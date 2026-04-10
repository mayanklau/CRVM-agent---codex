const vulnerabilityHeader = [
  { tableHeader: 'Host IP' },
  { tableHeader: 'CVE ID' },
  { tableHeader: 'Scanner Severity' },
  { tableHeader: 'Vulnerability Discovery Score' },
  { tableHeader: 'Environmental Discovery Score' },
  { tableHeader: 'CyTwin Score' },
];

const vulnerabilityDetail = [
  { tableDetail: 'IpAddress', type: 'tag' },
  { tableDetail: 'name', type: 'tag', cve: true },
  { tableDetail: 'severity' },
  { tableDetail: 'vulnerabilityDiscoveryScore', icon: true },
  { tableDetail: 'environmentScore', icon: true },
  { tableDetail: 'cytwinRiskScore', icon: true },
];

const vulnerabilityReports = [
  { label: 'IP Address', value: 'IpAddress' },
  { label: 'CVE ID', value: 'name' },
  { label: 'Scanner Severity', value: 'severity' },
  { label: 'Vulnerability Discovery Score', value: 'vulnerabilityDiscoveryScore' },
  { label: 'Environmental Discovery Score', value: 'environmentScore' },
  { label: 'CyTwin Score', value: 'cytwinRiskScore' },
];

const vulnerabilityOptions = [
  { label: 'IP Address', value: 'IpAddress' },
  { label: 'Cve ID', value: 'name' },
  { label: 'Scanner Severity', value: 'severity' },
  { label: 'CyTwin Score', value: 'cytwinRiskScore' },
  { label: 'Vulnerability Score', value: 'vulnerabilityDiscoveryScore' },
  { label: 'Environmental Discovery Score', value: 'environmentScore' },
  { label: 'Description', value: 'description' },
  { label: 'Department', value: 'Department' },
  { label: 'Package', value: 'package' },
];

const impactOptions = [
  { label: 'IP Address', value: 'IpAddress' },
  { label: 'Hardware ID', value: 'HardwareId' },
  { label: 'Serial Number', value: 'SerialNumber' },
  { label: 'HardwareType', value: 'HardwareType' },
  { label: 'Description', value: 'Description' },
  { label: 'Geographical Coordinates', value: 'GeographicalCoordinates' },
  { label: 'Vulnerability Discovery Score', value: 'vulDiscoveryScore' },
  { label: 'Environmental Discovery Score', value: 'AssetScore' },
  { label: 'CyTwin Score', value: 'AssetRisk' },
  { label: 'Hardware Impact', value: 'HardwareImpact' },
  { label: 'Confidentiality CIA', value: 'ConfidentialityCIA' },
  { label: 'Availability CIA', value: 'AvailabilityCIA' },
  { label: 'Integrity CIA', value: 'IntegrityCIA' },
  { label: 'Acquisition Date', value: 'AcquistiionDate' },
  { label: 'Asset Location', value: 'AssetLocation' },
  { label: 'Asset Complexity', value: 'AssetComplexity' },
  { label: 'Privileges Required', value: 'PrivilegesRequired' },
  { label: 'User Interaction', value: 'UserInteraction' },
  { label: 'System Type', value: 'SystemType' },
  { label: 'Maintenance Schedule', value: 'MaintenanceSchedule' },
  { label: 'Hardware Configuration', value: 'HardwareConfiguration' },
  { label: 'Software Configuration', value: 'SoftwareConfiguration' },
  { label: 'Physical Location', value: 'PhysicalLocation' },
  { label: 'Compliance Status', value: 'ComplianceStatus' },
  { label: 'Department', value: 'Department' },
  { label: 'Owner', value: 'Owner' },
  { label: 'Cost', value: 'Cost' },
  { label: 'Vendor Name', value: 'VendorName' },
  { label: 'Vendor Contact', value: 'VendorContact' },
];

const impactColumns = [
  { label: 'IP Address', value: 'IpAddress' },
  { label: 'Vulnerability Discovery Score', value: 'vulDiscoveryScore' },
  { label: 'Environmental Discovery Score', value: 'AssetScore' },
  { label: 'CyTwin Score', value: 'AssetRisk' },
  { label: 'Confidentiality CIA', value: 'ConfidentialityCIA' },
  { label: 'Availability CIA', value: 'AvailabilityCIA' },
  { label: 'Integrity CIA', value: 'IntegrityCIA' },
];

const hardwaretableHeaders = [
  { tableHeader: 'Vulnerability Discovery Score' },
  { tableHeader: 'Environment Discovery Score' },
  { tableHeader: 'Cytwin Score' },
  { tableHeader: 'Serial Number' },
  { tableHeader: 'Cost' },
  { tableHeader: 'MAC Address' },
  { tableHeader: 'Warrant Expiry Date' },
];

const hardwaretableDetails = [
  { tableDetail: 'vulDiscoveryScore', icon: true },
  { tableDetail: 'AssetScore', icon: true },
  { tableDetail: 'AssetRisk', icon: true },
  { tableDetail: 'SerialNumber' },
  { tableDetail: 'Cost', type: 'cost' },
  { tableDetail: 'MacAddress' },
  { tableDetail: 'WarrantExpiryDate', type: 'date' },
];

const dataTableHeaders = [
  { tableHeader: 'Vulnerability Discovery Score' },
  { tableHeader: 'Environment Discovery Score' },
  { tableHeader: 'Cytwin Score' },
  { tableHeader: 'Asset Name' },
  { tableHeader: 'Type' },
  { tableHeader: 'Owner' },
  { tableHeader: 'Business Unit' },
  { tableHeader: 'Classification' },
  { tableHeader: 'Weight' },
  { tableHeader: 'Serial Number' },
  { tableHeader: 'Barcode' },
  { tableHeader: 'Hardware Type' },
  { tableHeader: 'Description' },
  { tableHeader: 'Physical Location' },
  { tableHeader: 'Geographical Coordinates' },
  { tableHeader: 'Acquistiion Date' },
  { tableHeader: 'Cost' },
  { tableHeader: 'Asset Location' },
  { tableHeader: 'Asset Complexity' },
  { tableHeader: 'Privileges Required' },
  { tableHeader: 'User Interaction' },
  { tableHeader: 'Maintenance Schedule' },
  { tableHeader: 'Hardware Configuration' },
  { tableHeader: 'Software Configuration' },
  { tableHeader: 'MAC Address' },
  { tableHeader: 'Warrant Expiry Date' },
  { tableHeader: 'Vendor Name' },
  { tableHeader: 'Vendor Contact' },
  { tableHeader: 'System Type' },
];

const dataTableDetails = [
  { tableDetail: 'vulDiscoveryScore', icon: true },
  { tableDetail: 'AssetScore', icon: true },
  { tableDetail: 'AssetRisk', icon: true },
  { tableDetail: 'AssetName' },
  { tableDetail: 'Type' },
  { tableDetail: 'Owner' },
  { tableDetail: 'BusinessUnit' },
  { tableDetail: 'Classification' },
  { tableDetail: 'Weight' },
  { tableDetail: 'SerialNumber' },
  { tableDetail: 'Barcode' },
  { tableDetail: 'HardwareType' },
  { tableDetail: 'Description' },
  { tableDetail: 'PhysicalLocation' },
  { tableDetail: 'GeographicalCoordinates' },
  { tableDetail: 'AcquistiionDate', type: 'date' },
  { tableDetail: 'Cost', type: 'cost' },
  { tableDetail: 'AssetLocation' },
  { tableDetail: 'AssetComplexity' },
  { tableDetail: 'PrivilegesRequired' },
  { tableDetail: 'UserInteraction' },
  { tableDetail: 'MaintenanceSchedule' },
  { tableDetail: 'HardwareConfiguration' },
  { tableDetail: 'SoftwareConfiguration' },
  { tableDetail: 'MACAddress' },
  { tableDetail: 'WarrantExpiryDate', type: 'date' },
  { tableDetail: 'VendorName' },
  { tableDetail: 'VendorContact' },
  { tableDetail: 'SystemType' },
];

const softwaretableHeaders = [
  { tableHeader: 'MAC Address' },
  { tableHeader: 'Vulnerability Discovery Score' },
  { tableHeader: 'Environment Discovery Score' },
  { tableHeader: 'Cytwin Score' },
  { tableHeader: 'Version' },
  { tableHeader: 'OS Category' },
  { tableHeader: 'License Expiry Date' },
  { tableHeader: 'Installation Date' },
  { tableHeader: 'Price' },
  { tableHeader: 'Renewal Date' },
  { tableHeader: 'Serial Number' },
  { tableHeader: 'Acquistiion Date' },
  { tableHeader: 'Cost' },
  { tableHeader: 'Asset Complexity' },
  { tableHeader: 'Warrant Expiry Date' },
];

const softwareTableDetails = [
  { tableDetail: 'MACAddress' },
  { tableDetail: 'vulDiscoveryScore', icon: true },
  { tableDetail: 'AssetScore', icon: true },
  { tableDetail: 'AssetRisk', icon: true },
  { tableDetail: 'Version' },
  { tableDetail: 'OSCategory' },
  { tableDetail: 'LicenseExpiryDate', type: 'date' },
  { tableDetail: 'InstallationDate', type: 'date' },
  { tableDetail: 'Price', type: 'cost' },
  { tableDetail: 'RenewalDate', type: 'date' },
  { tableDetail: 'SerialNumber' },
  { tableDetail: 'AcquistiionDate', type: 'date' },
  { tableDetail: 'Cost', type: 'cost' },
  { tableDetail: 'AssetComplexity' },
  { tableDetail: 'WarrantExpiryDate', type: 'date' },
];

const humanresHeaders = [
  { tableHeader: 'CyTwin Score' },
  { tableHeader: 'Vulnerability Score' },
  { tableHeader: 'Asset Score' },
  { tableHeader: 'Employee ID' },
  { tableHeader: 'First Name' },
  { tableHeader: 'Last Name' },
  { tableHeader: 'Email ID' },
  { tableHeader: 'Department ID' },
  { tableHeader: 'Job Title' },
  { tableHeader: 'Role And Responsibility' },
  { tableHeader: 'Employment Status' },
  { tableHeader: 'Hire Date' },
  { tableHeader: 'Termination Date' },
  { tableHeader: 'Contact Information' },
  { tableHeader: 'Location' },
  { tableHeader: 'Salary' },
  { tableHeader: 'Skills' },
  { tableHeader: 'Highest Qualitification' },
  { tableHeader: 'Employee Badge' },
  { tableHeader: 'Employee ID Card' },
  { tableHeader: 'Access Card Details' },
  { tableHeader: 'Vehicle Assignment' },
];

const humanresDetails = [
  { tableDetail: 'AssetRisk', icon: true },
  { tableDetail: 'VulnerabilityScore', icon: true },
  { tableDetail: 'AssetScore', icon: true },
  { tableDetail: 'EmployeeId' },
  { tableDetail: 'FirstName' },
  { tableDetail: 'LastName' },
  { tableDetail: 'EmailId' },
  { tableDetail: 'DepartmentId' },
  { tableDetail: 'JobTitle' },
  { tableDetail: 'RoleAndResponsibility' },
  { tableDetail: 'EmploymentStatus' },
  { tableDetail: 'HireDate', type: 'date' },
  { tableDetail: 'TerminationDate', type: 'date' },
  { tableDetail: 'ContactInformation' },
  { tableDetail: 'Location' },
  { tableDetail: 'Salary' },
  { tableDetail: 'Skills' },
  { tableDetail: 'HighestQualitification' },
  { tableDetail: 'EmployeeBadge' },
  { tableDetail: 'EmployeeIdCard' },
  { tableDetail: 'AccessCardDetails' },
  { tableDetail: 'VehicleAssignment' },
];

const apiHeaders = [
  { tableHeader: 'Vulnerability Discovery Score' },
  { tableHeader: 'Environment Discovery Score' },
  { tableHeader: 'Cytwin Score' },
  { tableHeader: 'API Name' },
  { tableHeader: 'API Owner' },
];

const apiDetails = [
  { tableDetail: 'vulDiscoveryScore', icon: true },
  { tableDetail: 'AssetScore', icon: true },
  { tableDetail: 'AssetRisk', icon: true },
  { tableDetail: 'APIName' },
  { tableDetail: 'APIOwner' },
];

const assetColumns = [
  { label: 'IP Address', value: 'IpAddress' },
  { label: 'Mac Address', value: 'MacAddress' },
  { label: 'Vulnerability Discovery Score', value: 'vulDiscoveryScore' },
  { label: 'Environmental Discovery Score', value: 'AssetScore' },
  { label: 'CyTwin Score', value: 'AssetRisk' },
  { label: 'Asset Location', value: 'PhysicalLocation' },
  { label: 'Description', value: 'Description' },
];

const assetOptions = [
  { label: 'Asset Score', value: 'AssetScore' },
  { label: 'MAC Address', value: 'MACAddress' },
  { label: 'Description', value: 'Description' },
  { label: 'Confidentiality CIA', value: 'ConfidentialityCIA' },
  { label: 'Availability CIA', value: 'AvailabilityCIA' },
  { label: 'Integrity CIA', value: 'IntegrityCIA' },
  { label: 'Acquisition Date', value: 'AcquistiionDate' },
  { label: 'Asset Location', value: 'AssetLocation' },
  { label: 'Asset Complexity', value: 'AssetComplexity' },
  { label: 'Privileges Required', value: 'PrivilegesRequired' },
  { label: 'User Interaction', value: 'UserInteraction' },
  { label: 'System Type', value: 'SystemType' },
  { label: 'Maintenance Schedule', value: 'MaintenanceSchedule' },
  { label: 'Compliance Status', value: 'ComplianceStatus' },
  { label: 'Hardware Configuration', value: 'HardwareConfiguration' },
  { label: 'Software Configuration', value: 'SoftwareConfiguration' },
  { label: 'Physical Location', value: 'PhysicalLocation' },
  { label: 'Owner', value: 'Owner' },
  { label: 'Vendor Name', value: 'VendorName' },
  { label: 'Vendor Contact', value: 'VendorContact' },
  { label: 'Barcode', value: 'Barcode' },
  { label: 'Cost', value: 'Cost' },
];

export const grypeModels = {
  vulnerabilityList: {
    removeList: {
      headerName: '',
      tableHeaders: [
        { tableHeader: 'Host IP' },
        { tableHeader: 'Host Operating System' },
      ],
      tableDetails: [
        { tableDetail: 'IpAddress' },
        { tableDetail: 'OperatingSystem' },
      ],
      reports: [
        { label: 'IP Address', value: 'IpAddress' },
        { label: 'Host Operating System', value: 'OperatingSystem' },
      ],
    },

    uploadList: {
      headerName: '',
      tableHeaders: vulnerabilityHeader,
      tableDetails: vulnerabilityDetail,
      reports: vulnerabilityReports,
      options: vulnerabilityOptions,
    },

    'top-5': {
      headerName: '',
      tableHeaders: [
        { tableHeader: 'Host IP' },
        { tableHeader: 'Total Vulnerability Count' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'CyTwin Score' },
      ],
      tableDetails: [
        { tableDetail: 'hostIP', type: 'tag' },
        { tableDetail: 'Count' },
        { tableDetail: 'vulnerabilityDiscoveryScore', icon: true },
        { tableDetail: 'environmentScore', icon: true },
        { tableDetail: 'cytwinRiskScore', icon: true },
      ],
      reports: [
        { label: 'IP Address', value: 'hostIP' },
        { label: 'Total Vulnerability Count', value: 'Count' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
      ],
    },

    cve: {
      headerName: '',
      tableHeaders: vulnerabilityHeader,
      tableDetails: vulnerabilityDetail,
      reports: vulnerabilityReports,
      options: vulnerabilityOptions,
    },

    severity: {
      headerName: '',
      tableHeaders: vulnerabilityHeader,
      tableDetails: vulnerabilityDetail,
      reports: vulnerabilityReports,
      options: vulnerabilityOptions,
    },

    kev: {
      headerName: '',
      tableHeaders: vulnerabilityHeader,
      tableDetails: vulnerabilityDetail,
      reports: vulnerabilityReports,
      options: vulnerabilityOptions,
    },

    vulnbyos: {
      headerName: '',
      tableHeaders: vulnerabilityHeader,
      tableDetails: vulnerabilityDetail,
      reports: vulnerabilityReports,
      options: vulnerabilityOptions,
    },

    host: {
      tableHeaders: [
        { tableHeader: 'Host IP' },
        { tableHeader: 'Host FQDN' },
        { tableHeader: 'Host OS' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'CyTwin Score' },
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'hostFQDN' },
        { tableDetail: 'hostOS' },
        { tableDetail: 'vulnerabilityDiscoveryScore', icon: true },
        { tableDetail: 'environmentScore', icon: true },
        { tableDetail: 'cytwinScore', icon: true },
      ],
      reports: [
        { label: 'IP Address', value: 'IpAddress' },
        { label: 'Host FQDN', value: 'hostFQDN' },
        { label: 'Host OS', value: 'hostOS' },
        { label: 'Department', value: 'Department' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
      ],
    },

    cwe: {
      tableHeaders: [
        { tableHeader: 'Host IP' },
        { tableHeader: 'CWE ID' },
        { tableHeader: 'CWE Name' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'CyTwin Score' },
      ],
      tableDetails: [
        { tableDetail: 'IpAddress' },
        { tableDetail: 'CWEID' },
        { tableDetail: 'CWEName' },
        { tableDetail: 'vulnerabilityDiscoveryScore' },
        { tableDetail: 'environmentScore' },
        { tableDetail: 'cytwinRiskScore' },
      ],
      reports: [
        { label: 'IP Address', value: 'IpAddress' },
        { label: 'CWE ID', value: 'CWEID' },
        { label: 'CWE Name', value: 'CWEName' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
      ],
      options: [
        { label: 'IP Address', value: 'IpAddress' },
        { label: 'CWE ID', value: 'CWEID' },
        { label: 'CWE Name', value: 'CWEName' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'Impact', value: 'impact' },
        { label: 'Description', value: 'description' },
      ],
    },

    owasp: {
      tableHeaders: [
        { tableHeader: 'Host IP' },
        { tableHeader: 'CWE ID' },
        { tableHeader: 'CWE Name' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'CyTwin Score' },
      ],
      tableDetails: [
        { tableDetail: 'IpAddress' },
        { tableDetail: 'CWEID' },
        { tableDetail: 'CWEName' },
        { tableDetail: 'vulnerabilityDiscoveryScore' },
        { tableDetail: 'environmentScore' },
        { tableDetail: 'cytwinRiskScore' },
      ],
      reports: [
        { label: 'IP Address', value: 'IpAddress' },
        { label: 'CWE ID', value: 'CWEID' },
        { label: 'CWE Name', value: 'CWEName' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
      ],
      options: [
        { label: 'IP Address', value: 'IpAddress' },
        { label: 'CWE ID', value: 'CWEID' },
        { label: 'CWE Name', value: 'CWEName' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'Impact', value: 'impact' },
        { label: 'Description', value: 'description' },
      ],
    },

    'vuln-severity': {
      headerName: '',
      tableHeaders: vulnerabilityHeader,
      tableDetails: vulnerabilityDetail,
      reports: vulnerabilityReports,
      options: vulnerabilityOptions,
    },

    'unique-vuln': {
      tableHeaders: [
        { tableHeader: 'CVE ID' },
        { tableHeader: 'Scanner Severity' },
        { tableHeader: 'Scanner Score' },
      ],
      tableDetails: [
        { tableDetail: 'cveID', type: 'tag', cve: true },
        { tableDetail: 'severity' },
        { tableDetail: 'scannerVulnerabilityScore', icon: true },
      ],
      reports: [
        { label: 'CVE ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'severity' },
        { label: 'Scanner Score', value: 'scannerVulnerabilityScore' },
      ],
      options: [
        { label: 'CVE ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'severity' },
        { label: 'Scanner Score', value: 'scannerVulnerabilityScore' },
      ],
    },

    cvss: {
      headerName: '',
      tableHeaders: vulnerabilityHeader,
      tableDetails: vulnerabilityDetail,
      reports: vulnerabilityReports,
      options: vulnerabilityOptions,
    },

    aes: {
      headerName: '',
      tableHeaders: vulnerabilityHeader,
      tableDetails: vulnerabilityDetail,
      reports: vulnerabilityReports,
      options: vulnerabilityOptions,
    },

    vulnDetail: {
      tableHeaders: [
        { tableHeader: 'Host IP' },
        { tableHeader: 'CVE ID' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'CyTwin Score' },
        { tableHeader: 'Recommendations' },
      ],
      tableDetails: [
        { tableDetail: 'hostIP' },
        { tableDetail: 'cveID' },
        { tableDetail: 'VulnerabilityScore', icon: true },
        { tableDetail: 'AssetScore', icon: true },
        { tableDetail: 'CyTwinRiskScore', icon: true },
        { tableDetail: 'recommendations' },
      ],
      reports: [
        { label: 'IP Address', value: 'hostIP' },
        { label: 'Cve ID', value: 'cveID' },
        { label: 'CyTwin Score', value: 'CyTwinRiskScore' },
        { label: 'Vulnerability Score', value: 'VulnerabilityScore' },
      ],
    },

    ransom: {
      tableHeaders: [
        ...vulnerabilityHeader,
        { tableHeader: 'Ransomware Status' },
      ],
      tableDetails: [
        ...vulnerabilityDetail,
        { tableDetail: 'ransomwareStatus' },
      ],
      reports: [
        ...vulnerabilityReports,
        { label: 'Ransomware Status', value: 'ransomwareStatus' },
      ],
      options: [
        { label: 'IP Address', value: 'IpAddress' },
        { label: 'CVE ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'severity' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
        { label: 'Vulnerability Score', value: 'vulnerabilityDiscoveryScore' },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'Ransomware Status', value: 'ransomwareStatus' },
        { label: 'Description', value: 'description' },
        { label: 'Department', value: 'Department' },
      ],
    },

    ransom_rce_pe: {
      tableHeaders: [
        { tableHeader: 'Host IP' },
        { tableHeader: 'Vulnerability Title' },
        { tableHeader: 'Severity' },
        // { tableHeader: 'Description' },
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'name', type: 'tag', cve: true },
        { tableDetail: 'severity' },
        // { tableDetail: 'description' },
      ],
      reports: [
        { label: 'Host IP', value: 'IpAddress' },
        { label: 'Vulnerability Title', value: 'name' },
        { label: 'Severity', value: 'severity' },
      ],
    },

    epss: {
      headerName: '',
      tableHeaders: [
        { tableHeader: 'Host IP' },
        { tableHeader: 'CVE ID' },
        { tableHeader: 'Scanner Severity' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'CyTwin Score' },
      ],
      tableDetails: [
        { tableDetail: 'hostIP', type: 'tag' },
        { tableDetail: 'cveID', type: 'tag', cve: true },
        { tableDetail: 'severity' },
        { tableDetail: 'vulnerabilityDiscoveryScore', icon: true },
        { tableDetail: 'environmentScore', icon: true },
        { tableDetail: 'cytwinRiskScore', icon: true },
      ],
      reports: [
        { label: 'IP Address', value: 'hostIP' },
        { label: 'CVE ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'severity' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
      ],
      options: [
        { label: 'IP Address', value: 'hostIP' },
        { label: 'Cve ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'severity' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
        { label: 'Vulnerability Score', value: 'vulnerabilityDiscoveryScore' },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'Description', value: 'description' },
        { label: 'Department', value: 'Department' },
        { label: 'Package', value: 'package' },
      ],
    },

    patches: {
      tableHeaders: [
        { tableHeader: 'Host IP' },
        { tableHeader: 'CVE ID' },
        { tableHeader: 'Package' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'CyTwin Score' },
      ],
      tableDetails: [
        { tableDetail: 'hostIP' },
        { tableDetail: 'cveID' },
        { tableDetail: 'package' },
        { tableDetail: 'vulnerabilityDiscoveryScore', icon: true },
        { tableDetail: 'environmentScore', icon: true },
        { tableDetail: 'cytwinRiskScore', icon: true },
      ],
      reports: [
        { label: 'IP Address', value: 'hostIP' },
        { label: 'CVE ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'severity' },
        { label: 'Package', value: 'package' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
      ],
      options: [
        { label: 'IP Address', value: 'hostIP' },
        { label: 'CVE ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'severity' },
        { label: 'Package', value: 'package' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
        { label: 'Department', value: 'Department' },
        { label: 'Description', value: 'description' },
      ],
    },

    patchSeverity: {
      tableHeaders: [
        { tableHeader: 'Host IP' },
        { tableHeader: 'CVE ID' },
        { tableHeader: 'Package' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'CyTwin Score' },
      ],
      tableDetails: [
        { tableDetail: 'hostIP' },
        { tableDetail: 'cveID' },
        { tableDetail: 'package' },
        { tableDetail: 'vulnerabilityDiscoveryScore', icon: true },
        { tableDetail: 'environmentScore', icon: true },
        { tableDetail: 'cytwinRiskScore', icon: true },
      ],
      reports: [
        { label: 'IP Address', value: 'hostIP' },
        { label: 'CVE ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'Severity' },
        { label: 'Package', value: 'package' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
      ],
      options: [
        { label: 'IP Address', value: 'hostIP' },
        { label: 'CVE ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'Severity' },
        { label: 'Package', value: 'package' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
        { label: 'Department', value: 'Department' },
        { label: 'Description', value: 'description' },
      ],
    },

    cvelist: {
      headerName: '',
      tableHeaders: [
        { tableHeader: 'Host IP' },
        { tableHeader: 'Cve ID' },
        { tableHeader: 'Package' },
        { tableHeader: 'CyTwin Score' },
        { tableHeader: 'Vulnerability Score' },
        { tableHeader: 'Environmental Discovery Score' },
      ],
      tableDetails: [
        { tableDetail: 'hostIP', type: 'tag' },
        { tableDetail: 'cveID', type: 'tag', cve: true },
        { tableDetail: 'package' },
        { tableDetail: 'CyTwinRiskScore', icon: true },
        { tableDetail: 'VulnerabilityScore', icon: true },
        { tableDetail: 'AssetScore', icon: true },
      ],
    },
  },

  assetList: {
    uploadedVulnList: {
      headerName: 'Uploaded List',
      tableHeaders: [
        { tableHeader: 'Host Ip' },
        { tableHeader: 'Vulnerability Title' },
        { tableHeader: 'Severity' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'CyTwin Score' },
        { tableHeader: 'Scanner Score' },
      ],
      tableDetails: [
        { tableDetail: 'HostIP' },
        { tableDetail: 'VulnerabilityTitle' },
        { tableDetail: 'Severity' },
        { tableDetail: 'AssetScore', icon: true },
        { tableDetail: 'vulDiscoveryScore', icon: true },
        { tableDetail: 'AssetRisk', icon: true },
        { tableDetail: 'VulnerabilityScore', icon: true },
      ],
    },

    riskClassificationsDetails: {
      headerName: 'Risk Classification',
      tableHeaders: [
        { tableHeader: 'Property Type' },
        { tableHeader: 'Compliance Category' },
        { tableHeader: 'Owner' },
      ],
      tableDetails: [
        { tableDetail: 'PropertyType' },
        { tableDetail: 'ComplianceCategory' },
        { tableDetail: 'Owner' },
      ],
    },

    qualyspreview: {
      headerName: 'Qualys Data Preview',
      tableHeaders: [
        { tableHeader: 'IP Address' },
        { tableHeader: 'DNS' },
        { tableHeader: 'NetBIOS' },
        { tableHeader: 'OS' },
        { tableHeader: 'Scanned Status' },
        { tableHeader: 'Vulnerability Finding Status' },
        { tableHeader: 'QID' },
        { tableHeader: 'Title' },
        { tableHeader: 'Type' },
        { tableHeader: 'Severity' },
        { tableHeader: 'Port' },
        { tableHeader: 'protocol' },
        { tableHeader: 'fqdn' },
        { tableHeader: 'Cve ID' },
        { tableHeader: 'Vendor Reference' },
        { tableHeader: 'CVSS3BaseScore' },
        { tableHeader: 'CVSS3Temporal' },
        { tableHeader: 'Category' },
      ],
      tableDetails: [
        { tableDetail: 'IpAddress' },
        { tableDetail: 'DNS' },
        { tableDetail: 'NetBIOS' },
        { tableDetail: 'OS' },
        { tableDetail: 'scannedStatus' },
        { tableDetail: 'vulnerabilityFindingsStatus' },
        { tableDetail: 'QID' },
        { tableDetail: 'title' },
        { tableDetail: 'type' },
        { tableDetail: 'severity' },
        { tableDetail: 'port' },
        { tableDetail: 'protocol' },
        { tableDetail: 'fqdn' },
        { tableDetail: 'cveID' },
        { tableDetail: 'vendorReference' },
        { tableDetail: 'CVSS3BaseScore' },
        { tableDetail: 'CVSS3Temporal' },
        { tableDetail: 'category' },
      ],
    },

    tenablePreview: {
      headerName: 'Tenable Data Preview',
      tableHeaders: [
        { tableHeader: 'IP Address' },
        { tableHeader: 'Name' },
        { tableHeader: 'CVE ID' },
        { tableHeader: 'Severity' },
        { tableHeader: 'CVSS3BaseScore' },
        { tableHeader: 'Protocol' },
        { tableHeader: 'Synopsis' },
        { tableHeader: 'Risk' },
      ],
      tableDetails: [
        { tableDetail: 'IpAddress' },
        { tableDetail: 'Name' },
        { tableDetail: 'cveID' },
        { tableDetail: 'Severity' },
        { tableDetail: 'cvss3BaseScore' },
        { tableDetail: 'Protocol' },
        { tableDetail: 'Synopsis' },
        { tableDetail: 'Risk' },
      ],
    },

    'asset-type': {
      headerName: 'Hardware Supply',
      tableHeaders: [
        { tableHeader: 'IP Address' },
        { tableHeader: 'MAC Address' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'CyTwin Score' },
        { tableHeader: 'System Category' },
        { tableHeader: 'Software Configuration' },
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'MacAddress' },
        { tableDetail: 'vulDiscoveryScore', icon: true },
        { tableDetail: 'AssetScore', icon: true },
        { tableDetail: 'AssetRisk', icon: true },
        { tableDetail: 'SystemType' },
        { tableDetail: 'SoftwareConfiguration' },
      ],
      reports: [...assetColumns, { label: 'System Type', value: 'SystemType' }],
      options: assetOptions,
    },

    'asset-os': {
      headerName: 'OS Category',
      tableHeaders: [
        { tableHeader: 'IP Address' },
        { tableHeader: 'MAC Address' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'CyTwin Score' },
        { tableHeader: 'Software Name' },
        { tableHeader: 'OS Category' },
        { tableHeader: 'Bar Code' },
        { tableHeader: 'Hardware type' },
        { tableHeader: 'System Type' },
        { tableHeader: 'Description' },
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'MACAddress' },
        { tableDetail: 'vulDiscoveryScore', icon: true },
        { tableDetail: 'AssetScore', icon: true },
        { tableDetail: 'AssetRisk', icon: true },
        { tableDetail: 'SoftwareName' },
        { tableDetail: 'OSCategory' },
        { tableDetail: 'Barcode', type: 'bar' },
        { tableDetail: 'HardwareType' },
        { tableDetail: 'SystemType' },
        { tableDetail: 'Description' },
      ],
      reports: [...assetColumns],
      options: assetOptions,
    },

    hardwareSupplyDetails: {
      headerName: 'Hardware Supply',
      tableHeaders: [{ tableHeader: 'Asset Name' }],
      tableDetails: [{ tableDetail: 'HardwareType' }],
    },
    assetSeverityDetails: {
      headerName: 'Asset Severity',
      tableHeaders: [
        { tableHeader: 'Property Type' },
        { tableHeader: 'Owner' },
      ],
      tableDetails: [{ tableDetail: 'PropertyType' }, { tableDetail: 'Owner' }],
    },

    hardwareTypeDetails: {
      headerName: 'Hardware Type',
      tableHeaders: [
        { tableHeader: 'Asset Location' },
        { tableHeader: 'Physical Location' },
        { tableHeader: 'Owner' },
      ],
      tableDetails: [
        { tableDetail: 'AssetLocation' },
        { tableDetail: 'PhysicalLocation' },
        { tableDetail: 'Owner' },
      ],
    },

    'hardware-complexity': {
      headerName: 'Hardware Complexity',
      tableHeaders: [
        { tableHeader: 'IP Address' },
        { tableHeader: 'MAC Address' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'CyTwin Score' },
        { tableHeader: 'Bar Code' },
        { tableHeader: 'Hardware type' },
        { tableHeader: 'System Type' },
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'MacAddress' },
        { tableDetail: 'vulDiscoveryScore', icon: true },
        { tableDetail: 'AssetScore', icon: true },
        { tableDetail: 'AssetRisk', icon: true },
        { tableDetail: 'Barcode', type: 'bar' },
        { tableDetail: 'HardwareType' },
        { tableDetail: 'SystemType' },
      ],
      reports: [
        ...assetColumns,
        { label: 'Hardware Complexity', value: 'AssetComplexity' },
      ],
      options: assetOptions,
    },

    'hardware-location': {
      headerName: 'Hardware Location',
      tableHeaders: [
        { tableHeader: 'IP Address' },
        { tableHeader: 'MAC Address' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'CyTwin Score' },
        { tableHeader: 'Bar Code' },
        { tableHeader: 'Hardware type' },
        { tableHeader: 'System Type' },
        { tableHeader: 'Description' },
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'MacAddress' },
        { tableDetail: 'vulDiscoveryScore', icon: true },
        { tableDetail: 'AssetScore', icon: true },
        { tableDetail: 'AssetRisk', icon: true },
        { tableDetail: 'Barcode', type: 'bar' },
        { tableDetail: 'HardwareType' },
        { tableDetail: 'SystemType' },
        { tableDetail: 'Description' },
      ],
      reports: [
        ...assetColumns,
        { label: 'Asset Location', value: 'AssetLocation' },
      ],
      options: assetOptions,
    },

    'user-interaction': {
      headerName: 'User Interaction Details',
      tableHeaders: [
        { tableHeader: 'Ip Address' },
        { tableHeader: 'MAC Address' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'CyTwin Score' },
        { tableHeader: 'Asset Location' },
        { tableHeader: 'Owner' },
        { tableHeader: 'Description' },
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'MacAddress' },
        { tableDetail: 'vulDiscoveryScore', icon: true },
        { tableDetail: 'AssetScore', icon: true },
        { tableDetail: 'AssetRisk', icon: true },
        { tableDetail: 'PhysicalLocation' },
        { tableDetail: 'Owner' },
        { tableDetail: 'Description' },
      ],
      reports: [
        ...assetColumns,
        { label: 'User Interaction', value: 'UserInteraction' },
      ],
      options: assetOptions,
    },

    privileges: {
      headerName: 'Hardware Privileges',
      tableHeaders: [
        { tableHeader: 'Ip Address' },
        { tableHeader: 'MAC Address' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'CyTwin Score' },
        { tableHeader: 'Bar Code' },
        { tableHeader: 'System Type' },
        { tableHeader: 'Owner' },
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'MacAddress' },
        { tableDetail: 'vulDiscoveryScore', icon: true },
        { tableDetail: 'AssetScore', icon: true },
        { tableDetail: 'AssetRisk', icon: true },
        { tableDetail: 'Barcode', type: 'bar' },
        { tableDetail: 'SystemType' },
        { tableDetail: 'Owner' },
      ],
      reports: [...assetColumns],
      options: assetOptions,
    },

    'asset-data-class': {
      headerName: 'Data Classification',
      tableHeaders: [
        { tableHeader: 'Ip Address' },
        { tableHeader: 'MAC Address' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'CyTwin Score' },
        { tableHeader: 'Asset Name' },
        { tableHeader: 'Asset Location' },
        { tableHeader: 'Bar code' },
        { tableHeader: 'Classification' },
        { tableHeader: 'Owner' },
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'MACAddress' },
        { tableDetail: 'vulDiscoveryScore', icon: true },
        { tableDetail: 'AssetScore', icon: true },
        { tableDetail: 'AssetRisk', icon: true },
        { tableDetail: 'AssetName' },
        { tableDetail: 'AssetLocation' },
        { tableDetail: 'Barcode', type: 'bar' },
        { tableDetail: 'Classification' },
        { tableDetail: 'Owner' },
      ],
      reports: [...assetColumns],
      options: assetOptions,
    },

    'risk-class': {
      headerName: 'Asset Classification',
      tableHeaders: [
        { tableHeader: 'Ip Address' },
        { tableHeader: 'Mac Address' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'CyTwin Score' },
        { tableHeader: 'Asset Location' },
        { tableHeader: 'Bar code' },
        { tableHeader: 'Owner' },
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'MACAddress' },
        { tableDetail: 'vulDiscoveryScore', icon: true },
        { tableDetail: 'AssetScore', icon: true },
        { tableDetail: 'AssetRisk', icon: true },
        { tableDetail: 'AssetLocation' },
        { tableDetail: 'Barcode', type: 'bar' },
        { tableDetail: 'Owner' },
      ],
      reports: [...assetColumns],
      options: assetOptions,
    },

    vulnlist: {
      headerName: 'Vulnerability List',
      tableHeaders: [
        { tableHeader: 'Host IP' },
        { tableHeader: 'CVE ID' },
        { tableHeader: 'Scanner Severity' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'CyTwin Score' },
      ],
      tableDetails: [
        { tableDetail: 'hostIP', type: 'tag' },
        { tableDetail: 'cveID', type: 'tag', cve: true },
        { tableDetail: 'severity' },
        { tableDetail: 'vulnerabilityDiscoveryScore', icon: true },
        { tableDetail: 'environmentScore', icon: true },
        { tableDetail: 'cytwinRiskScore', icon: true },
      ],
      reports: [
        { label: 'IP Address', value: 'hostIP' },
        { label: 'CVE ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'severity' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
      ],
      options: [
        { label: 'IP Address', value: 'hostIP' },
        { label: 'Cve ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'severity' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
        { label: 'Vulnerability Score', value: 'vulnerabilityDiscoveryScore' },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'Description', value: 'description' },
        { label: 'Department', value: 'Department' },
        { label: 'Package', value: 'package' },
      ],
    },

    prioritized: {
      headerName: 'Prioritized Vulnerability List',
      tableHeaders: [
        { tableHeader: 'Host IP' },
        { tableHeader: 'Cve ID' },
        { tableHeader: 'Scanner Severity' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environment Discovery Score' },
        { tableHeader: 'CyTwin Score' },
      ],
      tableDetails: [
        { tableDetail: 'hostIP', type: 'tag' },
        { tableDetail: 'cveID', type: 'tag', cve: true },
        { tableDetail: 'severity' },
        { tableDetail: 'vulnerabilityDiscoveryScore', icon: true },
        { tableDetail: 'environmentScore', icon: true },
        { tableDetail: 'cytwinRiskScore', icon: true },
      ],
      reports: [
        { label: 'IP Address', value: 'hostIP' },
        { label: 'Cve ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'severity' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'Environment Discovery Score', value: 'environmentScore' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
      ],
      options: [
        { label: 'IP Address', value: 'hostIP' },
        { label: 'Cve ID', value: 'cveID' },
        { label: 'Host Os', value: 'hostOS' },
        { label: 'Description', value: 'description' },
        { label: 'Scanner Severity', value: 'severity' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'Environment Discovery Score', value: 'environmentScore' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
      ],
    },

    patchlist: {
      headerName: 'Patch List',
      tableHeaders: [
        { tableHeader: 'Host IP' },
        { tableHeader: 'CVE ID' },
        { tableHeader: 'Package' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'CyTwin Score' },
      ],
      tableDetails: [
        { tableDetail: 'hostIP' },
        { tableDetail: 'cveID' },
        { tableDetail: 'package' },
        { tableDetail: 'vulnerabilityDiscoveryScore', icon: true },
        { tableDetail: 'environmentScore', icon: true },
        { tableDetail: 'cytwinRiskScore', icon: true },
      ],
      reports: [
        { label: 'IP Address', value: 'hostIP' },
        { label: 'CVE ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'severity' },
        { label: 'Package', value: 'package' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
      ],
      options: [
        { label: 'IP Address', value: 'hostIP' },
        { label: 'CVE ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'severity' },
        { label: 'Package', value: 'package' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
        { label: 'Department', value: 'Department' },
        { label: 'Description', value: 'description' },
      ],
    },

    kevlist: {
      headerName: 'Kev List',
      tableHeaders: [
        { tableHeader: 'Host IP' },
        { tableHeader: 'CVE ID' },
        { tableHeader: 'Scanner Severity' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'CyTwin Score' },
      ],
      tableDetails: [
        { tableDetail: 'hostIP', type: 'tag' },
        { tableDetail: 'cveID', type: 'tag', cve: true },
        { tableDetail: 'severity' },
        { tableDetail: 'vulnerabilityDiscoveryScore', icon: true },
        { tableDetail: 'environmentScore', icon: true },
        { tableDetail: 'cytwinRiskScore', icon: true },
      ],
      reports: [
        { label: 'IP Address', value: 'hostIP' },
        { label: 'CVE ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'severity' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
      ],
      options: [
        { label: 'IP Address', value: 'hostIP' },
        { label: 'CVE ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'severity' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
        { label: 'Vulnerability Score', value: 'vulnerabilityDiscoveryScore' },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'Description', value: 'description' },
        { label: 'Department', value: 'Department' },
      ],
    },

    vulnBySeverity: {
      tableHeaders: [
        { tableHeader: 'Host IP' },
        { tableHeader: 'CVE ID' },
        { tableHeader: 'Scanner Severity' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'CyTwin Score' },
      ],
      tableDetails: [
        { tableDetail: 'hostIP', type: 'tag' },
        { tableDetail: 'cveID', type: 'tag', cve: true },
        { tableDetail: 'severity' },
        { tableDetail: 'vulnerabilityDiscoveryScore', icon: true },
        { tableDetail: 'environmentScore', icon: true },
        { tableDetail: 'cytwinRiskScore', icon: true },
      ],
      reports: [
        { label: 'IP Address', value: 'IpAddress' },
        { label: 'CVE ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'severity' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
      ],
      options: [
        { label: 'IP Address', value: 'hostIP' },
        { label: 'Cve ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'severity' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
        { label: 'Vulnerability Score', value: 'vulnerabilityDiscoveryScore' },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'Description', value: 'description' },
        { label: 'Department', value: 'Department' },
        { label: 'Package', value: 'package' },
      ],
    },

    aesListBySeverity: {
      tableHeaders: [
        { tableHeader: 'Host IP' },
        { tableHeader: 'Cve ID' },
        { tableHeader: 'Scanner Severity' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environment Discovery Score' },
        { tableHeader: 'CyTwin Score' },
      ],
      tableDetails: [
        { tableDetail: 'hostIP', type: 'tag' },
        { tableDetail: 'cveID', type: 'tag', cve: true },
        { tableDetail: 'severity' },
        { tableDetail: 'vulnerabilityDiscoveryScore', icon: true },
        { tableDetail: 'environmentScore', icon: true },
        { tableDetail: 'cytwinRiskScore', icon: true },
      ],
      reports: [
        { label: 'IP Address', value: 'hostIP' },
        { label: 'Cve ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'severity' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'Environment Discovery Score', value: 'environmentScore' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
      ],
      options: [
        { label: 'IP Address', value: 'hostIP' },
        { label: 'Cve ID', value: 'cveID' },
        { label: 'Host Os', value: 'hostOS' },
        { label: 'Description', value: 'description' },
        { label: 'Scanner Severity', value: 'severity' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'Environment Discovery Score', value: 'environmentScore' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
      ],
    },

    aes: {
      headerName: 'Prioritised Asset List',
      tableHeaders: [
        { tableHeader: 'Ip Address' },
        { tableHeader: 'Scanner Severity' },
        { tableHeader: 'Vulnarability Discovery Score' },
        { tableHeader: 'Cytwin score' },
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'Risk', icon: true },
        { tableDetail: 'vulDiscoveryScore', icon: true },
        { tableDetail: 'AssetRisk' },
      ],
    },

    vulnlistseverity: {
      headerName: 'Vulnerability List By Severity By HostIP',
      tableHeaders: [
        { tableHeader: 'Host IP' },
        { tableHeader: 'CVE ID' },
        { tableHeader: 'Scanner Severity' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'CyTwin Score' },
      ],
      tableDetails: [
        { tableDetail: 'hostIP', type: 'tag' },
        { tableDetail: 'cveID', type: 'tag', cve: true },
        { tableDetail: 'severity' },
        { tableDetail: 'vulnerabilityDiscoveryScore', icon: true },
        { tableDetail: 'environmentScore', icon: true },
        { tableDetail: 'cytwinRiskScore', icon: true },
      ],
      reports: [
        { label: 'IP Address', value: 'hostIP' },
        { label: 'CVE ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'severity' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
      ],
      options: [
        { label: 'IP Address', value: 'hostIP' },
        { label: 'Cve ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'severity' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
        { label: 'Vulnerability Score', value: 'vulnerabilityDiscoveryScore' },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'Description', value: 'description' },
        { label: 'Department', value: 'Department' },
        { label: 'Package', value: 'package' },
      ],
    },

    patchlistseverity: {
      headerName: 'Patch List By Severity',
      tableHeaders: [
        { tableHeader: 'Host IP' },
        { tableHeader: 'CVE ID' },
        { tableHeader: 'Package' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'CyTwin Score' },
      ],
      tableDetails: [
        { tableDetail: 'hostIP' },
        { tableDetail: 'cveID' },
        { tableDetail: 'package' },
        { tableDetail: 'vulnerabilityDiscoveryScore', icon: true },
        { tableDetail: 'environmentScore', icon: true },
        { tableDetail: 'cytwinRiskScore', icon: true },
      ],
      reports: [
        { label: 'IP Address', value: 'hostIP' },
        { label: 'CVE ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'severity' },
        { label: 'Package', value: 'package' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
      ],
      options: [
        { label: 'IP Address', value: 'hostIP' },
        { label: 'CVE ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'severity' },
        { label: 'Package', value: 'package' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
        { label: 'Department', value: 'Department' },
        { label: 'Description', value: 'description' },
      ],
    },

    kevlistseverity: {
      headerName: 'KEV List By Severity',
      tableHeaders: [
        { tableHeader: 'Host IP' },
        { tableHeader: 'CVE ID' },
        { tableHeader: 'Scanner Severity' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'CyTwin Score' },
      ],
      tableDetails: [
        { tableDetail: 'hostIP', type: 'tag' },
        { tableDetail: 'cveID', type: 'tag', cve: true },
        { tableDetail: 'severity' },
        { tableDetail: 'vulnerabilityDiscoveryScore', icon: true },
        { tableDetail: 'environmentScore', icon: true },
        { tableDetail: 'cytwinRiskScore', icon: true },
      ],
      reports: [
        { label: 'IP Address', value: 'hostIP' },
        { label: 'CVE ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'severity' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
      ],
      options: [
        { label: 'IP Address', value: 'hostIP' },
        { label: 'Cve ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'severity' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
        { label: 'Vulnerability Score', value: 'vulnerabilityDiscoveryScore' },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'Description', value: 'description' },
        { label: 'Department', value: 'Department' },
        { label: 'Package', value: 'package' },
      ],
    },

    ransomwareList: {
      headerName: 'Ransomware List',
      tableHeaders: [
        { tableHeader: 'Host IP' },
        { tableHeader: 'CVE ID' },
        { tableHeader: 'Scanner Severity' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'CyTwin Score' },
        { tableHeader: 'Ransomware Status' },
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'cveID', type: 'tag', cve: true },
        { tableDetail: 'severity' },
        { tableDetail: 'vulnerabilityDiscoveryScore', icon: true },
        { tableDetail: 'environmentScore', icon: true },
        { tableDetail: 'cytwinRiskScore', icon: true },
        { tableDetail: 'ransomwareStatus' },
      ],
      reports: [
        { label: 'IP Address', value: 'IpAddress' },
        { label: 'CVE ID', value: 'cveID' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
      ],
      options: [
        { label: 'IP Address', value: 'IpAddress' },
        { label: 'CVE ID', value: 'cveID' },
        { label: 'Scanner Severity', value: 'severity' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
        { label: 'Vulnerability Score', value: 'vulnerabilityDiscoveryScore' },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'Ransomware Status', value: 'ransomwareStatus' },
        { label: 'Description', value: 'description' },
        { label: 'Department', value: 'Department' },
      ],
    },

    cweList: {
      tableHeaders: [
        { tableHeader: 'Host IP' },
        { tableHeader: 'CWE ID' },
        { tableHeader: 'CWE Name' },
        { tableHeader: 'Vulnerability Discovery Score' },
        { tableHeader: 'Environmental Discovery Score' },
        { tableHeader: 'CyTwin Score' },
      ],
      tableDetails: [
        { tableDetail: 'IpAddress' },
        { tableDetail: 'CWEID' },
        { tableDetail: 'CWEName' },
        { tableDetail: 'vulnerabilityDiscoveryScore' },
        { tableDetail: 'environmentScore' },
        { tableDetail: 'cytwinRiskScore' },
      ],
      reports: [
        { label: 'IP Address', value: 'IpAddress' },
        { label: 'CWE ID', value: 'CWEID' },
        { label: 'CWE Name', value: 'CWEName' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
      ],
      options: [
        { label: 'IP Address', value: 'IpAddress' },
        { label: 'CWE ID', value: 'CWEID' },
        { label: 'CWE Name', value: 'CWEName' },
        { label: 'CyTwin Score', value: 'cytwinRiskScore' },
        {
          label: 'Vulnerability Discovery Score',
          value: 'vulnerabilityDiscoveryScore',
        },
        { label: 'Environmental Discovery Score', value: 'environmentScore' },
        { label: 'Impact', value: 'impact' },
        { label: 'Description', value: 'description' },
      ],
    },

    // 'vulnerability-severity': {
    //   headerName: 'Severity:',
    //   tableHeaders: [
    //     { tableHeader: 'IpAddress' },
    //     { tableHeader: 'CVE ID' },
    //     { tableHeader: 'Package' },
    //     { tableHeader: 'Severity' },
    //     { tableHeader: 'CVSS Base Score' },
    //     { tableHeader: 'Description' },
    //     { tableHeader: 'Recommendations' },
    //     { tableHeader: 'Fix Version' },
    //   ],
    //   tableDetails: [
    //     { tableDetail: 'IpAddress', type: 'tag' },
    //     { tableDetail: 'cveID' },
    //     { tableDetail: 'package' },
    //     { tableDetail: 'severity' },
    //     { tableDetail: 'cvss3BaseScore', icon: true },
    //     { tableDetail: 'description' },
    //     { tableDetail: 'fixStatus' },
    //     { tableDetail: 'fixVersions' },
    //   ],
    // }

    'hardware-impact': {
      reports: [
        ...impactColumns,
        { label: 'MAC Address', value: 'MacAddress' },
        { label: 'Hardware Impact', value: 'HardwareImpact' },
      ],
      options: [
        ...impactOptions,
        { label: 'MAC Address', value: 'MacAddress' },
      ],
    },

    'software-impact': {
      reports: [
        ...impactColumns,
        { label: 'MAC Address', value: 'MACAddress' },
        { label: 'Software Impact', value: 'SoftwareImpact' },
      ],
      options: [
        ...impactOptions,
        { label: 'MAC Address', value: 'MACAddress' },
      ],
    },

    'api-impact': {
      reports: [
        ...impactColumns,
        { label: 'MAC Address', value: 'MACAddress' },
        { label: 'API Impact', value: 'APIImpact' },
      ],
      options: [
        ...impactOptions,
        { label: 'MAC Address', value: 'MACAddress' },
      ],
    },

    'data-impact': {
      reports: [
        ...impactColumns,
        { label: 'MAC Address', value: 'MACAddress' },
        { label: 'Data Impact', value: 'DataImpact' },
      ],
      options: [
        ...impactOptions,
        { label: 'MAC Address', value: 'MACAddress' },
      ],
    },

    'database-impact': {
      reports: [
        ...impactColumns,
        { label: 'MAC Address', value: 'MACAddress' },
        { label: 'Database Impact', value: 'DatabaseImpact' },
      ],
      options: [
        ...impactOptions,
        { label: 'MAC Address', value: 'MACAddress' },
      ],
    },

    'human-resource-impact': {
      reports: [
        ...impactColumns,
        { label: 'MAC Address', value: 'MACAddress' },
        { label: 'Human Resource Impact', value: 'HRImpact' },
      ],
      options: [
        ...impactOptions,
        { label: 'MAC Address', value: 'MACAddress' },
      ],
    },

    'hardware-confidentiality': {
      headerName: 'Hardware Confidentiality',
      tableHeaders: [
        { tableHeader: 'Ip Address' },
        { tableHeader: 'Confidentiality CIA' },
        ...hardwaretableHeaders,
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'ConfidentialityCIA', type: 'tag1' },
        ...(hardwaretableDetails as { tableDetail: string; type: string }[]),
      ],
    },

    'software-confidentiality': {
      headerName: 'Software Confidentiality',
      tableHeaders: [
        { tableHeader: 'Ip Address' },
        { tableHeader: 'Confidentiality CIA' },
        ...softwaretableHeaders,
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'ConfidentialityCIA', type: 'tag1' },
        ...(softwareTableDetails as { tableDetail: string; type: string }[]),
      ],
    },

    'data-confidentiality': {
      headerName: 'Data Confidentiality',
      tableHeaders: [
        { tableHeader: 'Ip Address' },
        { tableHeader: 'Confidentiality CIA' },
        ...dataTableHeaders,
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'ConfidentialityCIA', type: 'tag1' },
        ...(dataTableDetails as { tableDetail: string; type: string }[]),
      ],
    },

    'api-confidentiality': {
      headerName: 'API Confidentiality',
      tableHeaders: [
        { tableHeader: 'Ip Address' },
        { tableHeader: 'Confidentiality CIA' },
        ...apiHeaders,
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'ConfidentialityCIA', type: 'tag1' },
        ...(apiDetails as { tableDetail: string; type: string }[]),
      ],
    },

    'database-confidentiality': {
      headerName: 'Database Confidentiality',
      tableHeaders: [
        { tableHeader: 'Ip Address' },
        { tableHeader: 'Confidentiality CIA' },
        ...dataTableHeaders,
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'ConfidentialityCIA', type: 'tag1' },
        ...(dataTableDetails as { tableDetail: string; type: string }[]),
      ],
    },

    'humanresource-confidentiality': {
      headerName: 'Human Resource Confidentiality',
      tableHeaders: [
        { tableHeader: 'Ip Address' },
        { tableHeader: 'Confidentiality CIA' },
        ...humanresHeaders,
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'ConfidentialityCIA', type: 'tag1' },
        ...(humanresDetails as { tableDetail: string; type: string }[]),
      ],
    },

    //////////////////////////////////////////////////////////////////

    'hardware-integrity': {
      headerName: 'Hardware Integrity',
      tableHeaders: [
        { tableHeader: 'Ip Address' },
        { tableHeader: 'Integrity CIA' },
        ...hardwaretableHeaders,
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'IntegrityCIA', type: 'tag1' },
        ...(hardwaretableDetails as { tableDetail: string; type: string }[]),
      ],
    },

    'software-integrity': {
      headerName: 'Software Integrity',
      tableHeaders: [
        { tableHeader: 'Ip Address' },
        { tableHeader: 'Integrity CIA' },
        ...softwaretableHeaders,
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'IntegrityCIA', type: 'tag1' },
        ...(softwareTableDetails as { tableDetail: string; type: string }[]),
      ],
    },

    'data-integrity': {
      headerName: 'Data Integrity',
      tableHeaders: [
        { tableHeader: 'Ip Address' },
        { tableHeader: 'Integrity CIA' },
        ...dataTableHeaders,
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'IntegrityCIA', type: 'tag1' },
        ...(dataTableDetails as { tableDetail: string; type: string }[]),
      ],
    },

    'database-integrity': {
      headerName: 'Database Integrity',
      tableHeaders: [
        { tableHeader: 'Ip Address' },
        { tableHeader: 'Integrity CIA' },
        ...dataTableHeaders,
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'IntegrityCIA', type: 'tag1' },
        ...(dataTableDetails as { tableDetail: string; type: string }[]),
      ],
    },

    'api-integrity': {
      headerName: 'API Integrity',
      tableHeaders: [
        { tableHeader: 'Ip Address' },
        { tableHeader: 'Integrity CIA' },
        ...apiHeaders,
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'IntegrityCIA', type: 'tag1' },
        ...(apiDetails as { tableDetail: string; type: string }[]),
      ],
    },

    'humanresource-integrity': {
      headerName: 'Humanresource Integrity',
      tableHeaders: [
        { tableHeader: 'Ip Address' },
        { tableHeader: 'Integrity CIA' },
        ...humanresHeaders,
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'IntegrityCIA', type: 'tag1' },
        ...(humanresDetails as { tableDetail: string; type: string }[]),
      ],
    },

    //////////////////////////////////////////////////////////////////////

    'hardware-availability': {
      headerName: 'Hardware Availability',
      tableHeaders: [
        { tableHeader: 'Ip Address' },
        { tableHeader: 'Availability CIA' },
        ...hardwaretableHeaders,
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'AvailabilityCIA', type: 'tag1' },
        ...(hardwaretableDetails as { tableDetail: string; type: string }[]),
      ],
    },

    'software-availability': {
      headerName: 'Software Availability',
      tableHeaders: [
        { tableHeader: 'Ip Address' },
        { tableHeader: 'Availability CIA' },
        ...softwaretableHeaders,
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'AvailabilityCIA', type: 'tag1' },
        ...(softwareTableDetails as { tableDetail: string; type: string }[]),
      ],
    },

    'data-availability': {
      headerName: 'Data Availability',
      tableHeaders: [
        { tableHeader: 'Ip Address' },
        { tableHeader: 'Availability CIA' },
        ...dataTableHeaders,
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'AvailabilityCIA', type: 'tag1' },
        ...(dataTableDetails as { tableDetail: string; type: string }[]),
      ],
    },

    'database-availability': {
      headerName: 'Database Availability',
      tableHeaders: [
        { tableHeader: 'Ip Address' },
        { tableHeader: 'Availability CIA' },
        ...dataTableHeaders,
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'AvailabilityCIA', type: 'tag1' },
        ...(dataTableDetails as { tableDetail: string; type: string }[]),
      ],
    },

    'api-availability': {
      headerName: 'API Availability',
      tableHeaders: [
        { tableHeader: 'Ip Address' },
        { tableHeader: 'Availability CIA' },
        ...apiHeaders,
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'AvailabilityCIA', type: 'tag1' },
        ...(apiDetails as { tableDetail: string; type: string }[]),
      ],
    },

    'humanresource-availability': {
      headerName: 'Humanresource Availability',
      tableHeaders: [
        { tableHeader: 'Ip Address' },
        { tableHeader: 'Availability CIA' },
        ...humanresHeaders,
      ],
      tableDetails: [
        { tableDetail: 'IpAddress', type: 'tag' },
        { tableDetail: 'AvailabilityCIA', type: 'tag1' },
        ...(humanresDetails as { tableDetail: string; type: string }[]),
      ],
    },

    assetHardwarePreview: {
      headerName: 'Asset Hardware Data Preview',
      tableHeaders: [
        { tableHeader: 'Hardware Id' },
        { tableHeader: 'Serial Number' },
        { tableHeader: 'Hardware Type' },
        { tableHeader: 'Description' },
        { tableHeader: 'Physical Location' },
        { tableHeader: 'Geographical Coordinates' },
        { tableHeader: 'Owner' },
        { tableHeader: 'Cost' },
        { tableHeader: 'Asset Location' },
        { tableHeader: 'Asset Complexity' },
        { tableHeader: 'Privileges Required' },
        { tableHeader: 'User Interaction' },
        { tableHeader: 'System Type' },
      ],
      tableDetails: [
        { tableDetail: 'HardwareId' },
        { tableDetail: 'SerialNumber' },
        { tableDetail: 'HardwareType' },
        { tableDetail: 'Description' },
        { tableDetail: 'PhysicalLocation' },
        { tableDetail: 'GeographicalCoordinates' },
        { tableDetail: 'Owner' },
        { tableDetail: 'Cost' },
        { tableDetail: 'AssetLocation' },
        { tableDetail: 'AssetComplexity' },
        { tableDetail: 'PrivilegesRequired' },
        { tableDetail: 'UserInteraction' },
        { tableDetail: 'SystemType' },
      ],
    },
  },
};
