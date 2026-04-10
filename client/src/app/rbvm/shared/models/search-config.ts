export type SearchParamKey =
  | 'hostIp'
  | 'vulTitle'
  | 'mac'
  | 'hostname'
  | 'cveId'
  | string; 

export type SolrEndpointKey =
  | 'hostIp'
  | 'vulnerabilityTitle'
  | 'cveId'
  | 'mac'         
  | 'hostname'    
  | string;       

export interface SolrEndpointConfig {
  path: string;
  resultKey: string;
}

export const SOLR_ENDPOINT_REGISTRY: Record<SolrEndpointKey, SolrEndpointConfig> = {
  hostIp: {
    path: 'riskLifeCycleSearch',
    resultKey: 'IpAddress',
  },
  vulnerabilityTitle: {
    path: 'solrSearchByVulnName',
    resultKey: 'VulnerabilityTitle',
  },
  cveId: {
    path: 'search-cve-data',
    resultKey: 'cveId',
  },
  mac: {
    path: 'solrAdMac',     
    resultKey: 'mac',          
  },
  hostname: {
    path: 'solrAdHostname',        
    resultKey: 'hostName',
  },
  adHostIp: {
    path: 'solrAdIpAddress',
    resultKey: 'IpAddress'
  },
};

export interface SearchFieldDef {
  label: string;
  paramKey: SearchParamKey;
  solrKey?: SolrEndpointKey;
  placeholder?: string;
}

export const SEARCH_FIELD_CATALOGUE: Record<string, SearchFieldDef> = {
  hostIp: {
    label: 'IP Address',
    paramKey: 'hostIp',
    solrKey: 'hostIp',
    placeholder: 'Search by IP Address',
  },
  vulTitle: {
    label: 'Vulnerability Title',
    paramKey: 'vulTitle',
    solrKey: 'vulnerabilityTitle',
    placeholder: 'Search by Vulnerability Title',
  },
  cveId: {
    label: 'CVE ID',
    paramKey: 'cveId',
    solrKey: 'cveId',
    placeholder: 'Search by CVE ID',
  },
  mac: {
    label: 'MAC Address',
    paramKey: 'mac',
    solrKey: 'mac',
    placeholder: 'Search by MAC Address',
  },
  hostname: {
    label: 'Hostname',
    paramKey: 'hostname',
    solrKey: 'hostname',
    placeholder: 'Search by Hostname',
  },  
  adHostIp: {
    label: 'IP Address',
    paramKey: 'hostIp',
    solrKey: 'adHostIp',
    placeholder: 'Search by IP Address',
  },
};

export const LIST_SEARCH_CONFIG: Record<string, string[]> = {
  cve:                   ['hostIp', 'vulTitle'],
  cvss:                  ['hostIp', 'vulTitle'],
  epss:                  ['hostIp', 'vulTitle'],
  kev:                   ['hostIp', 'vulTitle', 'cveId'],
  Severity:              ['hostIp', 'vulTitle'],                 
  'vuln-severity':       ['hostIp', 'vulTitle'],
  'sankey-vuln-severity':['hostIp', 'vulTitle'],
  'sankey-upload-severity':['hostIp', 'vulTitle'],
  uploadList:            ['hostIp', 'vulTitle'],
  aes:                   ['hostIp', 'vulTitle'],
  'unique-vuln':         ['hostIp', 'vulTitle', 'cveId'],
  vulnbyos:              ['hostIp', 'vulTitle'],
  cwe:                   ['hostIp'],
  host:                  ['hostIp'],
  'top-5':               ['hostIp'],
  autoHost:              ['adHostIp', 'hostname', 'mac'],
  tapHostname:           ['adHostIp', 'hostname', 'mac'],
  tapHostMacList:        ['adHostIp', 'hostname', 'mac'],
  tapMacList:            ['adHostIp', 'hostname', 'mac'],
  eyAutoHost:            ['hostIp'],
  autoVulnerabilityList: ['hostIp', 'vulTitle'],
  patches:               ['hostIp', 'vulTitle'],
  exploit:               ['hostIp', 'vulTitle'],
  ransom:                ['hostIp', 'vulTitle'],
  assetList:             ['hostIp'],
  mappedHost:            ['hostIp'],
  severity:              ['hostIp', 'vulTitle'],
};

export function getSearchFieldsForType(listType: string): SearchFieldDef[] {
  const keys = LIST_SEARCH_CONFIG[listType] ?? [];
  return keys
    .map((k) => SEARCH_FIELD_CATALOGUE[k])
    .filter(Boolean);
}

export function getDefaultSearchField(listType: string): SearchFieldDef | null {
  const fields = getSearchFieldsForType(listType);
  return fields.length > 0 ? fields[0] : null;
}