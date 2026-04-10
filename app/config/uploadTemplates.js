const uploadTemplates = {
    vulUploadTemplate: {
        /*
        CpmAssetId: {
            sourceCSVCol: ["CPM_Asset Id"],
            mandatory: true,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        */
        IpAddress: {
            sourceCSVCol: ["Host", "IP"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        SerialNumber: {
            sourceCSVCol: ["Serial Number"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        MacAddress: {
            sourceCSVCol: ["MAC Address"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        HostName: {
            sourceCSVCol: ["Host Name"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        CveId: {
            sourceCSVCol: ["CVE", "CVE ID"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        CweId: {
            sourceCSVCol: ["CweId"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        CweName: {
            sourceCSVCol: ["CweName"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        Severity: {
            sourceCSVCol: ["Risk", "Severity"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        Protocol: {
            sourceCSVCol: ["Protocol"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        }, 
        Port: {
            sourceCSVCol: ["Port"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        }, 
        Name: {
            sourceCSVCol: ["Name", "Title"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        /*
        VendorReference: {
            sourceCSVCol: ["Vendor Reference"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        */
        DNS: { //Qualys
            sourceCSVCol: ["DNS"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        OS: {  //Qualys
            sourceCSVCol: ["OS"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        ScannerPluginId: {
            sourceCSVCol: ["QID","Plugin ID"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        Synopsis: {
            sourceCSVCol: ["Synopsis","Impact"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        Description: {                      //prev change description
            sourceCSVCol: ["Description","Results"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        Solution: {
            sourceCSVCol: ["Solution"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        ReferenceLink: {
            sourceCSVCol: ["See Also"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        /*
        PluginOutput: {
            sourceCSVCol: "Plugin Output",
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        STIGSeverity: {
            sourceCSVCol: "STIG Severity",
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        */
        CvssV2BaseScore: {
            sourceCSVCol: ["CVSS v2.0 Base Score","CVSS Base"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        CvssV3BaseScore: {
            sourceCSVCol: ["CVSS v3.0 Base Score","CVSS3.1 Base"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        CvssV2TemporalScore: {
            sourceCSVCol: ["CVSS v2.0 Temporal Score","CVSS Temporal"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        CvssV3TemporalScore: {
            sourceCSVCol: ["CVSS v3.0 Temporal Score","CVSS3.1 Temporal"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        /*
        Cvss2ExploitabilityScore: {
            sourceCSVCol: "",
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        Cvss2ImpactScore: {
            sourceCSVCol: "",
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        Cvss2AttackVector: {
            sourceCSVCol: "",
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        Cvss3ExploitabilityScore: {
            sourceCSVCol: "",
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        Cvss3ImpactScore: {
            sourceCSVCol: "",
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        */
        CvssV2AttackVector: {
            sourceCSVCol: ["CVSS Base"],          //Qualys only
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        CvssV3AttackVector: {                
            sourceCSVCol: ["CVSS3.1 Base"],          //Qualys only
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        /*
        RiskFactor: {
            sourceCSVCol: "Risk Factor",
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        BID: {
            sourceCSVCol: "BID",
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        XREF: {
            sourceCSVCol: "XREF",
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        }
        */
        AssociatedMalware: {
            sourceCSVCol: ["Associated Malware"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        IPType: {
            sourceCSVCol: ["IP Type"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        //Varchar
        AgeCategory: {
            sourceCSVCol: ["Age Category"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        //boolean ->Yes,No
        ExploitAvailable: {
            sourceCSVCol: ["Exploit Available"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        //boolean ->Yes,No
        ZeroDay: {
            sourceCSVCol: ["Zero Day"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        //Int - >till
        scannerUspScore: {
            sourceCSVCol: ["VPR Score","TruRisk Score"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        packageName: {
            sourceCSVCol: ["packageName"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        packageVersion: {
            sourceCSVCol: ["packageVersion"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        OccurrenceDate: {
            sourceCSVCol: ["OccurrenceDate"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },

    },
    assetMasterUploadTemplate: {
        /*
        CpmAssetId: {
            sourceCSVCol: ["CPM_Asset Id"],
            mandatory: true,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        */
        IpAddress: {
            sourceCSVCol: ["Ip Address"],
            mandatory: true,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        SerialNumber: {
            sourceCSVCol: ["Serial Number"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        MacAddress: {
            sourceCSVCol: ["MAC Address"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        HostName: {
            sourceCSVCol: ["Host Name"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        }
    },
    assetInherentRiskUploadTemplate: {
        /*
        CpmAssetId: {
            sourceCSVCol: ["CPM_Asset Id"],
            mandatory: true,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        */
        Description: {
            sourceCSVCol: ["Description"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            validValues: []
        },
        AssetLocation: {
            sourceCSVCol: ["Asset Location"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Confidential",
            formula: "",
            validValues: ["Public" ,"Confidential","Internal","Restricted"]
        },
        PhysicalLocation: {
            sourceCSVCol: ["Physical Location"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "India",
            formula: "",
            validValues: []
        },
        AssetOwner: {
            sourceCSVCol: ["Asset Owner"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Ranganath",
            formula: "",
            validValues: []
        },
        DataCentreLocation: {
            sourceCSVCol: ["Data Centre Location"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Hyderabad",
            formula: "",
            validValues: []
        },
        ProbabilityOfOccurrence: {
            sourceCSVCol: ["Probability Of Occurrence"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "3.00",
            formula: "",
            validValues: []
        },
        SeverityOfThreat: {
            sourceCSVCol: ["Severity Of threat"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Low",
            formula: "",
            validValues: ["High","Medium","Low"]
        },
        ClassificationLevel: {
            sourceCSVCol: ["Classification Level"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Confidential",
            formula: "",
            validValues: []
        },
        AssetWeight: {
            sourceCSVCol: ["Asset Weight"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Low",
            formula: "",
            validValues: ["High","Medium","Low"]
        },
        AssetCriticality: {
            sourceCSVCol: ["Asset Criticality"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Low",
            formula: "",
            validValues: ["High","Medium","Low"]
        },
        PrivilegesRequired: {
            sourceCSVCol: ["Privileges Required"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "1",
            formula: "",
            validValues: ["1","0"]
        },
        UserInteraction: {
            sourceCSVCol: ["User Interaction"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "1",
            formula: "",
            validValues: ["1","0"]
        },
        HardwareOwnerEmail: {
            sourceCSVCol: ["HardwareOwner Email", "AssignedUserEmail"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            validValues: []
        },
        Department: {
            sourceCSVCol: ["Department"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "IT",
            formula: "",
            validValues: []
        },
        AssetReachability: {
            sourceCSVCol: ["AssetReachability"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Physical",
            formula: "",
            validValues: ["Internet","Intranet","Adjacent","Physical"]
        },
        OsCategory: {
            sourceCSVCol: ["OSCategory"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Linux",
            formula: "",
            validValues: ["Windows","MacOS","Linux"]
        },
        ConfidentialityValue: {
            sourceCSVCol: ["ConfidentialityValue"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Medium",
            formula: "",
            validValues: ["High","Medium","Low"]
        },
        AvailabilityValue: {
            sourceCSVCol: ["AvailabilityValue"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Medium",
            formula: "",
            validValues: ["High","Medium","Low"]
        },
        IntegrityValue: {
            sourceCSVCol: ["IntergrityValue"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Medium",
            formula: "",
            validValues: ["High","Medium","Low"]
        },
        CompensatoryControl: {
            sourceCSVCol: ["CompensatoryControl"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "AV/EDR/XDR",
            formula: "",
            validValues: []
        },
        HardwareType: {
            sourceCSVCol: ["Hardware Type"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Server",
            formula: "",
            validValues: ["Server","Laptop","Router"]
        },
        SystemType: {
            sourceCSVCol: ["System Type"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Virtual",
            formula: "",
            validValues: ["Virtual","Physical"]
        },
        LicenseType: {
            sourceCSVCol: ["LicenseType"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Commercial",
            formula: "",
            validValues: ["MIT","GPL","Commercial"]
        },
        LicenseExpiryDate: {
            sourceCSVCol: ["LicenseExpiryDate"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: ""
        },
        ComplianceStatus: {
            sourceCSVCol: ["Compliance Status"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Pending",
            formula: "",
            validValues: ["Pending","Non-Compliant","Compliant"]
        },
        Barcode: {
            sourceCSVCol: ["Barcode"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            validValues: []
        },
        QrCode: {
            sourceCSVCol: ["QR code"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            validValues: []
        },
        AcquisitionDate: {
            sourceCSVCol: ["Acquisition Date"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            validValues: []
        },
        MaintenanceSchedule: {
            sourceCSVCol: ["Maintenance Schedule"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            validValues: []
        },
        HardwareConfiguration: {
            sourceCSVCol: ["Hardware Configuration"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            validValues: []
        },
        SoftwareConfiguration: {
            sourceCSVCol: ["Software Configuration"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            validValues: []
        },
        WarrantExpiryDate: {
            sourceCSVCol: ["WarrantExpiryDate"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            validValues: []
        },
        VendorName: {
            sourceCSVCol: ["VendorName"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            validValues: []
        },
        ComplianceCategory: {
            sourceCSVCol: ["Compliance Category"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "PCI",
            formula: "",
            validValues: ["ISO","SOC2","PCI"]
        },
        BusinessUnits: {
            sourceCSVCol: ["Businuss units"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            validValues: []
        },
        Environment: {
            sourceCSVCol: ["Environment"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Prod",
            formula: "",
            validValues: ["Dev","Test","Prod"]
        },
        SupplyChainCategory: {
            sourceCSVCol: ["Supply Chain Category"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            validValues: []
        },
        ApiConfidentiality: {
            sourceCSVCol: ["API Confidentiality"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Medium",
            formula: "",
            validValues: ["High","Medium","Low"]
        },
        ApiIntegrity: {
            sourceCSVCol: ["API Integrity"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Medium",
            formula: "",
            validValues: ["High","Medium","Low"]
        },
        ApiAvailability: {
            sourceCSVCol: ["API Availability"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Medium",
            formula: "",
            validValues: ["High","Medium","Low"]
        },
        Classification: {
            sourceCSVCol: ["Classification"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Medium",
            formula: "",
            validValues: ["Confidential","Public"]
        },
        DataAvailability: {
            sourceCSVCol: ["Data Availability"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Medium",
            formula: "",
            validValues: ["High","Medium","Low"]
        },
        DataIntegrity: {
            sourceCSVCol: ["Data Integrity"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Medium",
            formula: "",
            validValues: ["High","Medium","Low"]
        },
        DataConfidentiality: {
            sourceCSVCol: ["Data Confidentiality"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Medium",
            formula: "",
            validValues: ["High","Medium","Low"]
        },
        DbConfidentiality: {
            sourceCSVCol: ["DB Confidentiality"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Medium",
            formula: "",
            validValues: ["High","Medium","Low"]
        },
        DbIntegrity: {
            sourceCSVCol: ["DB Integrity"],
            mandatory: false,   
            isAvailable: false,
            defaultVal: "Medium",
            formula: "",
            validValues: ["High","Medium","Low"]
        },
        DbAvailability: {
            sourceCSVCol: ["DB Availability"],
            mandatory: false,
            isAvailable: false,
            defaultVal: "Medium",
            formula: "",
            validValues: ["High","Medium","Low"]
        }
    },
    assetFinancialUploadTemplate: {
        IpAddress: {
            sourceCSVCol: ["Ip Address"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Asset"
        },
        SerialNumber: {
            sourceCSVCol: ["Serial Number"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Asset"
        },
        MacAddress: {
            sourceCSVCol: ["MAC Address"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Asset"
        },
        HostName: {
            sourceCSVCol: ["Host Name"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Asset"
        },
        AssetValue: {
            sourceCSVCol: ["Asset Cost (In Currency)"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Organizational"
        },
        CompensatoryControlAmount: {
            sourceCSVCol: ["Compensatory Control (In Currency)"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Organizational"
        },
        CompensatoryControlCount: {
            sourceCSVCol: ["Compensatory Control Count (In Numbers)"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Asset"
        },
        ALE_a: {
            sourceCSVCol: ["Annualized Loss Expectancy After (In Currency)"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Asset"
        },
        ALE_b: {
            sourceCSVCol: ["Annualized Loss Expectancy Before (In Numbers)"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Asset"
        },
        CapitalSecurity: {
            sourceCSVCol: ["Capital Security (In Currency)"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Asset"
        },
        ActualLossMagnitude: {
            sourceCSVCol: ["Actual Loss Magnitude (In Numbers)"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Asset"
        },
        ExpectedLossMagnitude: {
            sourceCSVCol: ["Expected Loss Magnitude (In Numbers)"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Asset"
        },
        TotalYear: {
            sourceCSVCol: ["Total Year (Asset Enrolled Time)"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Organizational"
        },
        Depreciation: {
            sourceCSVCol: ["Depreciation (YoY % on Asset cost)"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Asset"
        },
        AssetReachability: {
            sourceCSVCol: ["Asset Reachability"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Asset"
        },
        AssetWeight: {
            sourceCSVCol: ["Asset Weight"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Asset"
        },
        NumberOfPastIncidents: {
            sourceCSVCol: ["Number Of Past Incidents"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Asset"
        },
        TotalObservedPeriod: {
            sourceCSVCol: ["Total Observed Period (Time for which Data Shared for calculation)"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Organizational"
        },
        SecurityControlsCost: {
            sourceCSVCol: ["Security controls Cost (In Currency)"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Organizational"
        },
        EconomicCapital: {
            sourceCSVCol: ["Economic Capital (In Currency)"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Organizational"
        },
        ImpactPerHour: {
            sourceCSVCol: ["Impact Per Hr (In Currency)"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Asset"
        },
        AssetCriticality: {
            sourceCSVCol: ["Asset Criticality"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Asset"
        },
        AssetDownTimeHours: {
            sourceCSVCol: ["Asset Down Time (In Hrs)"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Asset"
        },
        ThreatProtectionLevel: {
            sourceCSVCol: ["Threat Protection Level (Numeric values 1-5)"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Asset"
        },
        EstimatedLossPerEvent: {
            sourceCSVCol: ["Estimated Loss Per Event (In Currency)"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Asset"
        },
        FrequencyOfThreatIncident: {
            sourceCSVCol: ["Frequency of threat incident"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Asset"
        },
        ProbabilityOfThreatIncident: {
            sourceCSVCol: ["Probability of threat incident"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Asset"
        },
        RTO: {
            sourceCSVCol: ["Recovery Time Objective(Hours)"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Asset"
        },
        RPO: {
            sourceCSVCol: ["Recovery Point Objective(Hours)"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Asset"
        },
        BusinessUnit: {
            sourceCSVCol: ["Business Unit"],
            mandatory: false,
            isAvailable: false,
            defaultVal: null,
            formula: "",
            tag: "Asset"
        }
    },
    miscTemplate:{
        "EnvScore": {},
        "AssetCIAScore": {},
        "DataCIAScore": {},
        "DatabaseCIAScore": {},
        "ApiCIAScore": {},
        "AvgCIAScore": {},
        "VulScore": {},
        "VulDiscoveryScore": {},
        "CytwinRiskScore": {},
        "CpmAssetId": {}
    }
}

module.exports = uploadTemplates;
