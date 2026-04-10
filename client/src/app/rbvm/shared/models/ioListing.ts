export const ioListingModels = {
  inventory: {
    tableHeaders: [
      { tableHeader: 'Library Name' },
      { tableHeader: 'Version' },
      { tableHeader: 'Ecosystem' },
      { tableHeader: 'License' },
      { tableHeader: 'Dependencies' },
      { tableHeader: 'Update Status' },
      { tableHeader: 'Security' },
    ],
    tableDetails: [
      { tableDetail: 'name' },
      { tableDetail: 'version' },
      { tableDetail: 'ecosystem' },
      { tableDetail: 'license' },
      { tableDetail: 'dependencies' },
      { tableDetail: 'updateStatus' },
      { tableDetail: 'security' },
    ],
  },
  vulnerability: {
    tableHeaders: [
      { tableHeader: 'Vulnerability ID' },
      { tableHeader: 'Severity' },
      { tableHeader: 'CVSS' },
      { tableHeader: 'Title' },
      { tableHeader: 'Component' },
      { tableHeader: 'Published Date' },
    ],
    tableDetails: [
      { tableDetail: 'vulnId' },
      { tableDetail: 'severity' },
      { tableDetail: 'cvssScore' },
      { tableDetail: 'title' },
      { tableDetail: 'componentName' },
      { tableDetail: 'publishedDate' },
    ],
  },
};