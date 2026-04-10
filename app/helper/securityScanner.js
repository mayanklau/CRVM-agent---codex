const { FormData } = require("formdata-node");
const { Blob } = require("blob-polyfill");
const constant = require("../config/constant")
const API_KEY = constant.securityScannerApi.secretKey;  

async function getScanResults(scanId) {
    let maxRetries = 5;
    let retryInterval = 5000; 

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        console.log(`Fetching scan results... Attempt ${attempt}`);
        
        try {
            const response = await fetch(
                `https://www.virustotal.com/api/v3/analyses/${scanId}`,
                { method: "GET", headers: { "x-apikey": API_KEY } }
            );
            const responseData = await response.json();
            const scanData = responseData.data.attributes;

            if (scanData.status === "completed") {
                return scanData;
            }
        } catch (error) {
            console.error("Error fetching scan results:", error.message);
        }

        await new Promise((resolve) => setTimeout(resolve, retryInterval));
    }

    return null;
}

exports.scanFileMiddleware = async (req, res, next) => {
    if (!req.file) {
        console.error("File not received in request.");
        return res.status(400).json({ error: "No file uploaded." });
    }

    console.log("Scanning file from memory...");

    try {
        const form = new FormData();
        form.append("file", new Blob([req.file.buffer], { type: "application/octet-stream" }));

        const uploadResponse = await fetch("https://www.virustotal.com/api/v3/files", {
            method: "POST",
            headers: { "x-apikey": API_KEY },
            body: form
        });
        const uploadResult = await uploadResponse.json();

        if (!uploadResult.data || !uploadResult.data.id) {
            throw new Error("Failed to get scan ID from VirusTotal: " + JSON.stringify(uploadResult));
        }

        const scanId = uploadResult.data.id;
        console.log("Scan ID:", scanId);

        const scanData = await getScanResults(scanId);

        if (!scanData) {
            return res.status(500).json({ error: "VirusTotal scan did not complete in time." });
        }

        let maliciousCount = 0;
        let suspiciousCount = 0;

        Object.values(scanData.results).forEach((result) => {
            if (result.category === "malicious") maliciousCount++;
            if (result.category === "suspicious") suspiciousCount++;
        });

        if (maliciousCount > 0 || suspiciousCount > 0) {
            return res.status(400).json({
                message: "File scan failed! Malware detected",
                maliciousDetections: maliciousCount,
                suspiciousDetections: suspiciousCount,
                scanResults: scanData.results,
            });
        }

        console.log("File is safe, proceeding to next middleware...");
        if (req.file && req.file.path) {
            fs.unlink(req.file.path, (err) => {
                if (err) {
                    console.error("Error deleting file:", err);
                } else {
                    console.log("File deleted from disk.");
                }
            });
        }

        next();

    } catch (scanError) {
        console.error("VirusTotal API Error:", scanError.message);
        return res.status(500).json({ error: "Error scanning file", details: scanError.message });
    }
};
