export const colorMappingVulnerability: { [key: string]: string } = {
  Critical: '#a32e22',
  High: '#f97316',
  Medium: '#f9c816',
  Low: '#2c8746',
  Negligible: '#0072BB',
  Unknown: '#474747',
  None: '#7F8487',
  Linux: '#7F8487',
  Windows: '#FCC314',
  MacOS: '#5f5c60',
  Other: '#413F42',
};

export const colorMappingSeverity: { [key: string]: string } = {
  Critical: 'rgba(163, 46, 34, 0.30)',
  High: 'rgba(249, 115, 22, 0.30)',
  Medium: 'rgba(249, 200, 22, 0.30)',
  Low: 'rgba(44, 135, 70,0.30)',
};

export const colorMappingAsset: { [key: string]: string } = {
  Critical: '#a32e22',
  Medium: '#f9c816',
  Low: '#2c8746',
  High: '#f97316',
  Network: '#413F42',
  Adjacent: '#7F8487',
  Physical: '#FCC314',
  Local: '#FFDD67',
  'Linux Kernel 2.6': '#413F42',
  'Linux Kernel 4.15 on Ubuntu 18.04 (bionic)': '#7F8487',
  'Microsoft Windows': '#FCC314',
  'FreeBSD 10.3': '#FFDD67',
  None: '#22c55e',
  External: '#7F8487',
  Internal: '#FCC314',
  Yes: '#1DE81C',
  No: '#FF0141',
  Sensitive: '#FF0141',
  Confidential: '#FA8128',
  Restricted: '#FFFF01',
  Public: '#1DE81C',
};
