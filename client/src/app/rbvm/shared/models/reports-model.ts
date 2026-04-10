interface ReportConfig {
  columns: { label: string; code: string }[];
  options: { label: string; code: string }[];
}

interface ReportsConfig {
  [key: string]: ReportConfig;
}

export const reports: ReportsConfig = {
  'asset-list': {
    columns: [
      { label: 'IP Address', code: 'IpAddress' },
      { label: 'Asset Score', code: 'AssetScore' },
      { label: 'MAC Address', code: 'MACAddress' },
      // { label: 'Description', code: 'Description' },
      { label: 'Confidentiality CIA', code: 'ConfidentialityCIA' },
      { label: 'Availability CIA', code: 'AvailabilityCIA' },
      { label: 'Integrity CIA', code: 'IntegrityCIA' },
      { label: 'Asset Location', code: 'AssetLocation' },
      // { label: 'Privileges Required', code: 'PrivilegesRequired' },
      { label: 'User Interaction', code: 'UserInteraction' },
      { label: 'System Type', code: 'SystemType' },
      { label: 'Hardware Configuration', code: 'HardwareConfiguration' },
      { label: 'Software Configuration', code: 'SoftwareConfiguration' },
      { label: 'Physical Location', code: 'PhysicalLocation' },
      { label: 'Vendor Name', code: 'VendorName' },
      { label: 'Exploitability', code: 'Exploitability' },
      { label: 'Ransomware', code: 'Ransomeware' },
      { label: 'Priority', code: 'Priority' },
    ],
    options: [
      { label: 'Asset Score', code: 'AssetScore' },
      { label: 'MAC Address', code: 'MACAddress' },
      { label: 'Description', code: 'Description' },
      { label: 'Confidentiality CIA', code: 'ConfidentialityCIA' },
      { label: 'Availability CIA', code: 'AvailabilityCIA' },
      { label: 'Integrity CIA', code: 'IntegrityCIA' },
      { label: 'Asset Location', code: 'AssetLocation' },
      // { label: 'Privileges Required', code: 'PrivilegesRequired' },
      { label: 'User Interaction', code: 'UserInteraction' },
      { label: 'System Type', code: 'SystemType' },
      { label: 'Compliance Status', code: 'ComplianceStatus' },
      { label: 'Hardware Configuration', code: 'HardwareConfiguration' },
      { label: 'Software Configuration', code: 'SoftwareConfiguration' },
      { label: 'Physical Location', code: 'PhysicalLocation' },
      // { label: 'Vendor Name', code: 'VendorName' },
      { label: 'Barcode', code: 'Barcode' },
      { label: 'Cost', code: 'Cost' },
      { label: 'Exploitability', code: 'Exploitability' },
      { label: 'Ransomware', code: 'Ransomeware' },
      { label: 'Priority', code: 'Priority' },
    ],
  },
  'asset-risk-acceptance': {
    columns: [
      { label: 'IP Address', code: 'IpAddress' },
      { label: 'Status', code: 'Status' },
      { label: 'Start Date', code: 'StartDate' },
      { label: 'Expiry Date', code: 'ExpiryDate' },
      { label: 'Reason', code: 'Reason' },
      { label: 'User ID', code: 'UserId' },
    ],
    options: [
      { label: 'ID', code: 'Id' },
      { label: 'IP Address', code: 'IpAddress' },
      { label: 'Status', code: 'Status' },
      { label: 'Start Date', code: 'StartDate' },
      { label: 'Expiry Date', code: 'ExpiryDate' },
      { label: 'Reason', code: 'Reason' },
      { label: 'User ID', code: 'UserId' },
    ],
  },
  'vulnerability-risk-acceptance': {
    columns: [
      { label: 'IP Address', code: 'IpAddress' },
      { label: 'Vulnerability Title', code: 'VulnerabilityTitle' },
      { label: 'Status', code: 'Status' },
      { label: 'Start Date', code: 'StartDate' },
      { label: 'Expiry Date', code: 'ExpiryDate' },
      { label: 'Reason', code: 'Reason' },
      { label: 'User ID', code: 'UserId' },
    ],
    options: [
      { label: 'ID', code: 'Id' },
      { label: 'IP Address', code: 'IpAddress' },
      { label: 'Vulnerability Title', code: 'VulnerabilityTitle' },
      { label: 'Status', code: 'Status' },
      { label: 'Start Date', code: 'StartDate' },
      { label: 'Expiry Date', code: 'ExpiryDate' },
      { label: 'Reason', code: 'Reason' },
      { label: 'User ID', code: 'UserId' },
    ],
  },
  'user-interaction': {
    columns: [
      { label: 'IP Address', code: 'IpAddress' },
      { label: 'Scanner Severity', code: 'AssetCriticality' },
      { label: 'Scanner Score', code: 'ScannerScore' },
      { label: 'Vulnerability Discovery Score', code: 'VulDiscoveryScore' },
      { label: 'Asset Score', code: 'AssetScore' },
      { label: 'CPR Score', code: 'CyTwinRiskScore' },
      { label: 'User Interaction', code: 'UserInteraction' },
      { label: 'Department', code: 'Department' },
      { label: 'Exploitability', code: 'Exploitability' },
      { label: 'Ransomware', code: 'Ransomware' },
      { label: 'Priority', code: 'Priority' },
    ],
    options: [
      { label: 'IP Address', code: 'IpAddress' },
      { label: 'Scanner Severity', code: 'AssetCriticality' },
      { label: 'Scanner Score', code: 'ScannerScore' },
      { label: 'Vulnerability Discovery Score', code: 'VulDiscoveryScore' },
      { label: 'Asset Score', code: 'AssetScore' },
      { label: 'CPR Score', code: 'CyTwinRiskScore' },
      { label: 'User Interaction', code: 'UserInteraction' },
      { label: 'Department', code: 'Department' },
      { label: 'Exploitability', code: 'Exploitability' },
      { label: 'Ransomware', code: 'Ransomware' },
      { label: 'Priority', code: 'Priority' },
    ],
  },
  'ticket-list': {
    columns: [
      { label: 'Ticket ID', code: 'TicketId' },
      { label: 'Subject', code: 'Subject' },
      { label: 'Status', code: 'StatusName' },
      { label: 'Department', code: 'DepartmentName' },
      { label: 'Priority', code: 'Priority' },
      { label: 'Description', code: 'Description' },
      { label: 'Requester Email', code: 'RequesterEmailId' },
      { label: 'Technician Email', code: 'TechnicianEmailId' },
      { label: 'DueDate', code: 'DueDate' },
      { label: 'CreatedDate', code: 'CreatedDate' },
      { label: 'Resolution', code: 'Resolution' },
    ],
    options: [
      { label: 'Ticket ID', code: 'TicketId' },
      { label: 'Subject', code: 'Subject' },
      { label: 'Status', code: 'StatusName' },
      { label: 'Department', code: 'DepartmentName' },
      { label: 'Priority', code: 'Priority' },
      { label: 'Description', code: 'Description' },
      { label: 'Requester Email', code: 'RequesterEmailId' },
      { label: 'Technician Email', code: 'TechnicianEmailId' },
      { label: 'DueDate', code: 'DueDate' },
      { label: 'CreatedDate', code: 'CreatedDate' },
      { label: 'Resolution', code: 'Resolution' },
    ],
  },
};
export const TYPES = [
  { name: '.xlsx', code: '.xlsx' },
  { name: '.csv', code: '.csv' },
  { name: '.json', code: '.json' },
  { name: '.pdf', code: '.pdf' },
];

export const LIST_OPTIONS = [
  { label: 'Unique Vulnerability', value: 'unique-vuln' },
  { label: 'Scanner Vulnerability', value: 'severity' },
  { label: 'Vulnerability by OS', value: 'vulnbyos' },
  { label: 'Mapped Host List', value: 'mappedHostList' },
  { label: 'Unmapped Host List', value: 'unmappedHostList' },
  { label: 'Indexed Vulnerability', value: 'indexedVuln' },
  { label: 'Grouped Vulnerability', value: 'groupedVuln' },
  { label: 'Prioritized Vulnerabilities', value: 'aes' },
  { label: 'Prioritized Asset List', value: 'prioritized-asset-list' },
  { label: 'CWE', value: 'cwe' },
  { label: 'EPSS', value: 'epss' },
  { label: 'KEV', value: 'kev' },
  { label: 'OWASP Top 10', value: 'owasp' },
  { label: 'Ransomware List', value: 'ransom' },
  { label: 'Patches List', value: 'patches' },
  { label: 'Asset by OS', value: 'asset-os' },
  { label: 'Hardware Complexity', value: 'hardware-complexity' },
  { label: 'Asset Risk Acceptance', value: 'asset-risk-acceptance' },
  {
    label: 'Vulnerability Risk Acceptance',
    value: 'vulnerability-risk-acceptance',
  },
];

export const LIST_CONFIGURATIONS: Record<string, any> = {
  'unique-vuln': {
    endpoint: 'uniqueList',
    countEndpoint: 'uniqueSeverityCount',
  },
  severity: {
    endpoint: 'vulnChartUploadList',
    countEndpoint: 'scannerSeverityCount',
  },
  mappedHostList: {
    endpoint: 'hostList',
    listType: 'mapped',
  },
  unmappedHostList: {
    endpoint: 'hostList',
    listType: 'unmapped',
  },
  indexedVuln: {
    endpoint: 'indexedVulnList',
  },
  epss: { endpoint: 'epssList' },
  kev: { endpoint: 'kevList' },
  host: { endpoint: 'hostList' },
  cwe: { endpoint: 'cweList' },
  owasp: { endpoint: 'owaspList' },
  groupedVuln: { endpoint: 'vulnerabilityList' },
  ransom: { endpoint: 'ransomwareList' },

  patches: { endpoint: 'patchesList', countEndpoint: 'patcheSeverityCount' },
  vulnbyos: {
    endpoint: 'OsVulnList',
    queryKey: 'ostype',
    countEndpoint: 'vulnerabilityCountByOS',
  },
  'prioritized-asset-list': {
    endpoint: 'prioritizedAssetList',
  },
  'asset-os': {
    endpoint: 'assetOSList',
    countEndpoint: 'osClassficationChartData',
    useDetailPopup: true,
  },
  aes: {
    endpoint: 'aesList',
    countEndpoint: 'aesCountBySeverity',
    // secondaryCountEndpoint: 'aesCountBySeverityByDepartement',
    // departmentOptions: ['Devops', 'Network', 'IT', 'Security', 'Business'],
  },
  'risk-class': {
    endpoint: 'assetClassficationList',
    countEndpoint: 'assetClassficationChartData',
    totalField: 'payloadCount',
    useDetailPopup: true,
    queryKey: 'type',
  },
  'data-impact': { endpoint: 'dataImpactReports', useDetailPopup: true },
  'database-impact': {
    endpoint: 'databaseImpactReports',
    useDetailPopup: true,
  },
  'api-impact': { endpoint: 'apiImpactReports', useDetailPopup: true },
  'human-resource-impact': {
    endpoint: 'humanResourceImpactReports',
    useDetailPopup: true,
  },
  // 'asset-data-class': {
  //   endpoint: 'assetDataClassficationList',
  //   countEndpoint: 'assetDataClassficationChartData',
  //   useDetailPopup: true,
  // },
  // 'user-interaction': {
  //   endpoint: 'userInteractionList',
  //   countEndpoint: 'userInteractionChartData',
  //   useDetailPopup: true,
  // },
  'hardware-complexity': {
    endpoint: 'hardwareComplexityList',
    countEndpoint: 'harwareComplexityChartData',
    useDetailPopup: true,
  },
  privileges: {
    endpoint: 'hardwarePrivelegesList',
    countEndpoint: 'hardwarePrivelegesChartData',
    useDetailPopup: true,
  },
  'asset-type': {
    endpoint: 'assetTypeList',
    countEndpoint: 'assetTypeChartData',
    useDetailPopup: true,
  },
  'asset-risk-acceptance': {
    endpoint: 'getApprovedListIp',
  },
  'vulnerability-risk-acceptance': {
    endpoint: 'getApprovedListVuln',
  },
};

export default {
  TYPES,
  LIST_OPTIONS,
  LIST_CONFIGURATIONS,
};
