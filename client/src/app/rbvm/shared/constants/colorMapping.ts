function getCssVariable(variableName: string): string {
    return getComputedStyle(document.documentElement).getPropertyValue(variableName).trim();
}

export const colorMappingVulnerability: { [key: string]: string } = {
    Critical: getCssVariable('--chart-critical'),
    High: getCssVariable('--chart-high'),
    Medium: getCssVariable('--chart-medium'),
    Low: getCssVariable('--chart-low'), 
    Negligible: getCssVariable('--chart-negligible'),
    Unknown: getCssVariable('--chart-unknow'),
    None: getCssVariable('--chart-none'),
    
};

export const colorMappingSeverityDisplay: { [key: string]: string } = {
    Critical: getCssVariable('--chart-critical'),
    High: getCssVariable('--chart-high'),
    Medium: getCssVariable('--chart-medium'),
    Low: getCssVariable('--chart-low'),
    Safe: getCssVariable('--chart-medium')  };
  

export const colorMappingAsset: { [key: string]: string } = {
    Critical: getCssVariable('--chart-critical'),
    High: getCssVariable('--chart-high'),
    Medium: getCssVariable('--chart-medium'),
    Low: getCssVariable('--chart-low'), 
    Local: '#FFDD67',
    'Linux Kernel 2.6': '#413F42',
    'Linux Kernel 4.15 on Ubuntu 18.04 (bionic)': '#7F8487',
    'Microsoft Windows' : '#FCC314',
    'FreeBSD 10.3' : '#FFDD67',
    None: '#22c55e',
    External: '#7F8487',
    Internal: '#FCC314',
    Yes: '#1275c1',
    No: '#33333e',
    Sensitive: '#FF0141',
    Confidential: '#FA8128',
    Restricted: '#FFFF01',
    Public: '#1DE81C',
};

export const colorMappingBorder: { [key: string]: string } = {
    Critical: getCssVariable('--red-400'),
    High: getCssVariable('--orange-400'),
    Medium: getCssVariable('--green-400'),
    Low: getCssVariable('--blue-400'), 
    Local: '#FFDD67',
    'Linux Kernel 2.6': '#413F42',
    'Linux Kernel 4.15 on Ubuntu 18.04 (bionic)': '#7F8487',
    'Microsoft Windows' : '#FCC314',
    'FreeBSD 10.3' : '#FFDD67',
    None: '#E8E8E8',
    External: '#7F8487',
    Internal: '#FCC314',
    Yes: '#1f893f65',
    No: '#ea011c59',
    Sensitive: '#FF0141',
    Confidential: '#FA8128',
    Restricted: '#FFFF01',
    Public: '#1DE81C',
};
