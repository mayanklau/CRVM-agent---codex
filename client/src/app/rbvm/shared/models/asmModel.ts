export const asmModels = {
  asmList: {

    owasp: {
      tableHeaders: [
        { tableHeader: 'Domian Name' },
        { tableHeader: 'OWASP' },
        { tableHeader: 'Title' },
        { tableHeader: 'Severity' },
      ],
      tableDetails: [
        { tableDetail: 'Affected' },
        { tableDetail: 'OwaspId' },
        { tableDetail: 'Title' },
        { tableDetail: 'Severity' },
      ],
    },

    typo: {
      tableHeaders: [
        { tableHeader: 'Domian Name' },
        { tableHeader: 'Type of Fuzzer' },
        { tableHeader: 'Ip Addresses' },
      ],
      tableDetails: [
        { tableDetail: 'TypoSquat' },
        { tableDetail: 'FuzzerType' },
        { tableDetail: 'IpAddress' },
      ],
    },

    domain: {
      tableHeaders: [
        { tableHeader: 'Certificate Issuer' },
        { tableHeader: 'Common Name' },
        { tableHeader: 'Valid From' },
        { tableHeader: 'Valid Till' },
        { tableHeader: 'Matching Domains' },
      ],
      tableDetails: [
        { tableDetail: 'certIssuerOrg' },
        { tableDetail: 'commonName' },
        { tableDetail: 'lastAccessTimestamp' },
        { tableDetail: 'validityStartTimestamp' },
        { tableDetail: 'validityEndTimestamp' },
        { tableDetail: 'matchingNameValues' }
      ],
    },

    grep: {
      tableHeaders: [
        { tableHeader: 'Repository Name' },
        { tableHeader: 'Repository URL' },
        { tableHeader: 'Repository Files' },
      ],
      tableDetails: [
        { tableDetail: 'repositoryName' },
        { tableDetail: 'repositoryURL' },
        { tableDetail: 'repositoryFilesNames', type: 'array' },
      ],
    },

    pin: {
      tableHeaders: [
        { tableHeader: 'User Name' },
        { tableHeader: 'Password' },
      ],
      tableDetails: [
        { tableDetail: 'Email' },
        { tableDetail: 'Password' },
      ],
    },

    port: {
      tableHeaders: [
        { tableHeader: 'IP' },
        { tableHeader: 'Name' },
        { tableHeader: 'Port' },
        { tableHeader: 'Protocol' },
        { tableHeader: 'State' },
      ],
      tableDetails: [
        { tableDetail: 'IpAddress' },
        { tableDetail: 'DomainName' },
        { tableDetail: 'Port' },
        { tableDetail: 'Protocol' },
        { tableDetail: 'State' },
      ],
    },

    ns: {
      tableHeaders: [
        { tableHeader: 'Name' },
        { tableHeader: 'Type' },
        { tableHeader: 'Addresses' },
        { tableHeader: 'Server' },

      ],
      tableDetails: [
        { tableDetail: 'name',  },
        { tableDetail: 'type' },
        { tableDetail: 'addresses' },
        { tableDetail: 'server' },
      ],
    },
    
    enu: {
      tableHeaders: [
        { tableHeader: 'URL' },
        { tableHeader: 'Certificate Algorithm' },
        { tableHeader: 'Certificate SANs' },
        { tableHeader: 'Issuer Common Name' },
        { tableHeader: 'Issuer Organization' },
        { tableHeader: 'Valid Days To Expire' },
        { tableHeader: 'Issuer Organization' },
        { tableHeader: 'Valid Till' },
        { tableHeader: 'SSL/TLS Score' },
      ],
      tableDetails: [
        { tableDetail: 'url' },
        { tableDetail: 'cert_alg' },
        { tableDetail: 'cert_sans' },
        { tableDetail: 'issuer_cn' },
        { tableDetail: 'issuer_o' },
        { tableDetail: 'valid_days_to_expire' },
        { tableDetail: 'valid_till' },
        { tableDetail: 'SSL/TLS Score' },
      ],
    }
  }
};
