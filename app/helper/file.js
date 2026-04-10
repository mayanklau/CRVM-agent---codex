const multer = require("multer");
const path = require("path");
const fs = require("fs");
const ExcelJS = require("exceljs");
const csv = require("csv-parser");
const XLSX = require("xlsx");


const ALLOWED_EXTENSIONS = ["csv", "xls", "xlsx", "xml"];
const ALLOWED_MIME_TYPES = [
  "text/csv",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/xml",
  "text/xml",
];
const BLOCKED_MIME_TYPES = [
  "application/vnd.ms-excel.sheet.macroEnabled.12", 
];
const MAX_FILE_SIZE = 10 * 1024 * 1024; 


const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const { uploadType } = req.query;
    const uploadPath =
      uploadType === "vulnerability"
        ? process.env.DEFAULT_SCANNER_UPLOAD_DIR
        : process.env.DEFAULT_ASSET_UPLOAD_DIR;

    console.log(`[INFO] Creating directory: ${uploadPath}`);
    fs.mkdirSync(uploadPath, { recursive: true });

    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const fileExt = path.extname(file.originalname).toLowerCase();
    const fileSubName = path
      .basename(file.originalname, fileExt)
      .toLowerCase()
      .replace(/\s+/g, "-");
    const uniqueSuffix = `${Math.floor(Math.random() * 1000)}-${Date.now()}`;
    const newFileName = `${fileSubName}-${uniqueSuffix}${fileExt}`;

    console.log(`[INFO] Generated filename: ${newFileName}`);
    cb(null, newFileName);
  },
});


function checkFileType(req, file, cb) {
  const fileExt = path.extname(file.originalname).toLowerCase().slice(1);
  const mimeType = file.mimetype;

  console.log(
    `[INFO] Checking file: ${file.originalname}, MIME: ${mimeType}, Ext: ${fileExt}`
  );

  if (file.size > MAX_FILE_SIZE) {
    req.errorMsg = `File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)}MB limit.`;
    console.log("[WARNING] File too large.");
    return cb(null, false);
  }

  if (BLOCKED_MIME_TYPES.includes(mimeType)) {
    req.errorMsg = "Macro-enabled Excel files (.xlsm) are not allowed.";
    console.log("[WARNING] Blocked macro-enabled Excel file.");
    return cb(null, false);
  }

  if (fileExt === "csv" && mimeType.startsWith("text/")) {
    console.log("[INFO] CSV file accepted.");
    return cb(null, true);
  }

  if (!ALLOWED_EXTENSIONS.includes(fileExt) || !ALLOWED_MIME_TYPES.includes(mimeType)) {
    req.errorMsg = "Only .csv, .xls, .xlsx, and .xml files are allowed.";
    console.log("[WARNING] Invalid file type.");
    return cb(null, false);
  }

  console.log("[INFO] File validation passed.");
  return cb(null, true);
}


async function validateMacros(req, res, next) {
  const uploadType = req.query.uploadType;

  if (!req.file && !req.files?.file1 && !req.files?.file2) {
    return res.status(400).json({ error: "Please upload file(s)" });
  }

  const filesToCheck = [];
  if (uploadType === "finance") {
    if (req.files?.file1) filesToCheck.push(...req.files.file1);
    if (req.files?.file2) filesToCheck.push(...req.files.file2);
  } else if (req.file) {
    filesToCheck.push(req.file);
  }

  if (filesToCheck.length === 0) {
    return res.status(400).json({ error: "No file found for macro validation" });
  }

  try {
    for (const file of filesToCheck) {
      const ext = path.extname(file.originalname).toLowerCase();
      if (ext === ".xlsx" || ext === ".xls") {
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.readFile(file.path);
        if (workbook.vbaProject) {
          fs.unlink(file.path, (err) => {
            if (err) console.error("Failed to delete macro file:", err);
          });
          return res.status(400).json({
            error: `File "${file.originalname}" contains macros and is not allowed.`,
          });
        }
      }
    }
    console.log("[INFO] Macro validation passed.");
    next();
  } catch (err) {
    console.error("[ERROR] Error validating Excel file(s):", err);
    for (const file of filesToCheck) {
      fs.unlink(file.path, (e) => {
        if (e) console.error("Cleanup failed:", e);
      });
    }
    return res.status(400).json({ error: "Failed to validate Excel file(s)." });
  }
}

async function ReadCsv(filePath) {
  const ext = filePath.split(".").pop().toLowerCase();

  const normalizeHeader = (header) => {
    if (!header) return "";
    return String(header)
      .replace(/\uFEFF/g, "") 
      .replace(/[^\S\r\n]+/g, " ") 
      .replace(/\s+/g, " ") 
      .trim();
  };

  if (ext === "csv") {
    return new Promise((resolve, reject) => {
      const results = [];
      let originalHeaders = [];
      let normalizedHeaders = [];

      const parser = csv();

      parser.on("headers", (hdrs) => {
        originalHeaders = hdrs.slice();
        normalizedHeaders = hdrs.map((h) => normalizeHeader(h));
      });

      fs.createReadStream(filePath)
        .pipe(parser)
        .on("data", (row) => results.push(row))
        .on("end", () => {
          const normalized = results.map((row) => {
            const obj = {};
            for (let i = 0; i < originalHeaders.length; i++) {
              const orig = originalHeaders[i];
              const norm = normalizedHeaders[i] || normalizeHeader(orig);
              obj[norm] = Object.prototype.hasOwnProperty.call(row, orig)
                ? row[orig]
                : null;
            }
            return obj;
          });

          if (normalized.length === 0 && normalizedHeaders.length > 0) {
            const emptyRow = {};
            normalizedHeaders.forEach((h) => (emptyRow[h] = null));
            resolve([emptyRow]);
          } else {
            resolve(normalized);
          }
        })
        .on("error", (err) => reject(err));
    });
  }

  if (ext === "xls") {
    try {
      const workbook = XLSX.readFile(filePath, { type: "file" });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(sheet, { defval: null, raw: false });

      if (!jsonData.length) return [];

      const headers = Object.keys(jsonData[0]).map(normalizeHeader);
      const data = jsonData.map((row) => {
        const normalizedRow = {};
        for (const [key, value] of Object.entries(row)) {
          normalizedRow[normalizeHeader(key)] = value;
        }
        return normalizedRow;
      });

      return data.length ? data : [{}];
    } catch (err) {
      throw new Error("Failed to read legacy .xls file: " + err.message);
    }
  }

  if (ext === "xlsx") {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);

    const worksheet = workbook.worksheets[0];
    if (!worksheet) return [];

    const headers = [];
    worksheet.getRow(1).eachCell((cell) => {
      let raw = "";
      if (cell && typeof cell.value === "object") {
        raw = cell.value.text ?? (cell.value.richText ? cell.value.richText.map(t => t.text).join("") : "");
      } else {
        raw = cell && cell.value != null ? String(cell.value) : "";
      }
      headers.push(normalizeHeader(raw));
    });

    const data = [];
    const lastHeaderIndex = headers.length;
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return; 
      const obj = {};
      for (let col = 1; col <= lastHeaderIndex; col++) {
        const key = headers[col - 1];
        if (key) {
          const cell = row.getCell(col);
          obj[key] = cell && cell.value !== undefined ? cell.value : null;
        }
      }
      data.push(obj);
    });

    if (data.length === 0 && headers.length > 0) {
      const emptyRow = {};
      headers.forEach((h) => (h ? (emptyRow[h] = null) : ""));
      return [emptyRow];
    }

    return data;
  }

  throw new Error("Unsupported file type. Only CSV, XLS, XLSX allowed.");
}



const uploadMulter = multer({
  storage,
  fileFilter: checkFileType,
});

exports.upload = function (req, res, next) {
  const uploadType = req.query.uploadType;
  const uploader =
    uploadType === "finance"
      ? uploadMulter.fields([
          { name: "file1", maxCount: 1 },
          { name: "file2", maxCount: 1 },
        ])
      : uploadMulter.single("file");
  return uploader(req, res, next);
};

exports.validateMacros = validateMacros;
exports.ReadCsv = ReadCsv;
