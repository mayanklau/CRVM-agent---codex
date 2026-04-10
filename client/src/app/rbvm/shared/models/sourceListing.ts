export const sourceListingModel = {
  sourceList: {
    headerName: 'Source Listing',
    tableHeaders: [
      { tableHeader: 'Repository Name' },
      { tableHeader: 'Repository URL' },
      { tableHeader: 'Scan Status' },
      { tableHeader: 'Code Base' },
      { tableHeader: 'Code Base Version' },
      { tableHeader: 'Code Base Edition' },
      { tableHeader: 'Last Updated' },
    ],
    tableDetails: [
      { tableDetail: 'repositoryName' },
      { tableDetail: 'repositoryUrl' },
      { tableDetail: 'scanStatus' },
      { tableDetail: 'codeBase' },
      { tableDetail: 'codeBaseVersion' },
      { tableDetail: 'codeBaseEdition' },
      { tableDetail: 'updatedDate' },
    ],
    reports: [
      { label: 'Repository Name', code: 'repositoryName' },
      { label: 'Repository URL', code: 'repositoryUrl' },
      { label: 'Scan Status', code: 'scanStatus' },
      { label: 'Code Base', code: 'codeBase' },
      { label: 'Code Base Version', code: 'codeBaseVersion' },
      { label: 'Code Base Edition', code: 'codeBaseEdition' },
      { label: 'Last Updated', code: 'updatedDate' },
    ],
  },
};
