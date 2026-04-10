export const fieldsHost: Array<{ name: string; code: string }> = [
  { name: 'Host IP', code: 'IpAddress' },
  { name: 'Vulnerability Discovery Score', code: 'VulDiscoveryScore' },
  { name: 'Environmental Discovery Score', code: 'EnvScore' },
  { name: 'CPR Score', code: 'CytwinRiskScore' },
];

export const fieldsVuln: Array<{ name: string; code: string }> = [
  { name: 'Host IP', code: 'IpAddress' },
  { name: 'Vulnerability Title', code: 'Name' },
  { name: 'Scanner Severity', code: 'scannerUspScore' },
  { name: 'Vulnerability Discovery Score', code: 'VulDiscoveryScore' },
  { name: 'Environmental Discovery Score', code: 'EnvScore' },
  { name: 'CPR Score', code: 'CytwinRiskScore' },
];

export const fieldsCWE: Array<{ name: string; code: string }> = [
  { name: 'Host IP', code: 'IpAddress' },
  { name: 'CWE ID', code: 'CWE ID' },
  { name: 'CWE Name', code: 'CWE Name' },
  { name: 'Vulnerability Discovery Score', code: 'VulDiscoveryScore' },
  { name: 'Environmental Discovery Score', code: 'EnvScore' },
  { name: 'CPR Score', code: 'CytwinRiskScore' },
];

export const fieldsUniqueVuln: Array<{ name: string; code: string }> = [
  { name: 'Vulnerability Title', code: 'Name' },
  { name: 'Scanner Severity', code: 'Severity' },
  { name: 'Scanner Score', code: 'VulScore' },
];

export const fieldsTop5: Array<{ name: string; code: string }> = [
  { name: 'Host IP', code: 'IpAddress' },
  { name: 'Vulnerability Title', code: 'Name' },
  { name: 'Scanner Severity', code: 'scannerUspScore' },
  { name: 'Vulnerability Discovery Score', code: 'VulDiscoveryScore' },
  { name: 'Environmental Discovery Score', code: 'EnvScore' },
  { name: 'CPR Score', code: 'CytwinRiskScore' },
];

export const fieldsAutoHost: Array<{ name: string; code: string }> = [
  { name: 'Host IP', code: 'ipAddress' },
  { name: 'Mac Address', code: 'macAddress' },
  { name: 'Hostname', code: 'hostname' },
];

export const fieldsSankeyVuln: Array<{ name: string; code: string }> = [
    { name: 'Host IP', code: 'IpAddress' },
    { name: 'Vulnerability Title', code: 'Name' },  
    { name: 'Vulnerability Discovery Score', code: 'VulDiscoveryScore' },
    { name: 'Environmental Discovery Score', code: 'EnvScore' },
    { name: 'CPR Score', code: 'CytwinRiskScore' },
];

export const FIELDS_MAP: Record<string, Array<{ name: string; code: string }>> = {
  'host': fieldsHost,
  'asset-list': fieldsHost,
  'asset-os': fieldsHost,
  'asset-data-class': fieldsHost,
  'unique-vuln': fieldsUniqueVuln,
  'severity': fieldsVuln,
  'vulnbyos': fieldsTop5,
  'cwe': fieldsCWE,
  'top5': fieldsTop5,
  'sankey-vuln-severity': fieldsSankeyVuln,
  'sankey-upload-severity': fieldsSankeyVuln,
};

export default {
  fieldsHost,
  fieldsVuln,
  fieldsCWE,
  fieldsUniqueVuln,
  fieldsTop5,
  fieldsSankeyVuln,
  FIELDS_MAP,
};
