const Sequelize = require('sequelize');
const sequelize = require('../../../core/mysql-db')
const sequelizeAD = require('../../../core/mysql-db-AssetDiscovery.js')
const tableAlias = require("../../../config/tableAlias.js");
const scannerResult = tableAlias.scannerResult;
const assetMaster = tableAlias.assetMaster;
const auto_discovery_system_stats = tableAlias.auto_discovery_system_stats
// Function to fetch CVE IDs from MySQL
exports.fetchIpAddresssFromMySQL = async (zoneId ) => {
  try {
    const results = await sequelize.query(`SELECT distinct(sr.IpAddress) as IpAddress FROM ${scannerResult} sr
                                          Inner Join ${assetMaster} am on am.CpmAssetId = sr.CpmAssetId
                                          Where am.ZoneId = ${zoneId} `, {
      type: Sequelize.QueryTypes.SELECT
    });
    return results;
  } catch (error) {
    console.error('Error IpAddress IDs from MySQL:', error.message);
    throw error;
  }
};

function escapeSolrQuery(query) {
  if (!query) return query;
  return query.replace(/([+\-!(){}\[\]^"~*?:\\/]|&&|\|\|)/g, '\\$1');
}

exports.searchIpAddress = async (query, solrClient, zoneId) => {
  try {
    if (!query || query.length > 50) {
      throw new Error('Invalid search query');
    }

    const dynamicFieldName = `zone${zoneId}_IpAddress`;

    // Build query like: zone1_IpAddress:query*
    const solrQuery = solrClient.query()
      .q(`${dynamicFieldName}:${query}*`);

    return new Promise((resolve, reject) => {
      solrClient.search(solrQuery, (solrErr, result) => {
        if (solrErr) {
          console.error('Error searching in Solr:', solrErr);
          reject('Error searching');
        } else {
          const searchResults = result.response.docs.map(doc => ({
            IpAddress: doc[dynamicFieldName]
          }));
          resolve(searchResults);
        }
      });
    });
  } catch (error) {
    console.error('Error searching in IpAddress List:', error.message);
    throw error;
  }
};



  


exports.fetchADIpAddresssFromMySQL = async () => {
  try {
    const results = await sequelizeAD.query(` 
      SELECT Distinct ip 
        FROM ${auto_discovery_system_stats}
     `, {
      type: Sequelize.QueryTypes.SELECT
    });
    return results;
  } catch (error) {
    console.error('Error IpAddress IDs from MySQL:', error.message);
    throw error;
  }
};

function escapeSolrQuery(query) {
  if (!query) return query;
  return query.replace(/([+\-!(){}\[\]^"~*?:\\/]|&&|\|\|)/g, '\\$1');
}

exports.fetchADMacAddresssFromMySQL = async () => {
  try {
    const results = await sequelizeAD.query(` 
      SELECT Distinct mac
        FROM ${auto_discovery_system_stats}
     `, {
      type: Sequelize.QueryTypes.SELECT
    });
    return results;
  } catch (error) {
    console.error('Error mac IDs from MySQL:', error.message);
    throw error;
  }
};

function escapeSolrQuery(query) {
  if (!query) return query;
  return query.replace(/([+\-!(){}\[\]^"~*?:\\/]|&&|\|\|)/g, '\\$1');
}

exports.fetchADHostNameFromMySQL = async () => {
  try {
    const results = await sequelizeAD.query(` 
      SELECT Distinct hostname
        FROM ${auto_discovery_system_stats}
     `, {
      type: Sequelize.QueryTypes.SELECT
    });
    return results;
  } catch (error) {
    console.error('Error hostname from MySQL:', error.message);
    throw error;
  }
};

function escapeSolrQuery(query) {
  if (!query) return query;
  return query.replace(/([+\-!(){}\[\]^"~*?:\\/]|&&|\|\|)/g, '\\$1');
}




exports.searchADIpAddress = async (query, solrClient) => {
  try {
    if (!query || query.length > 50) {
      throw new Error('Invalid search query');
    }

    const dynamicFieldName = `AD_IpAddress`;

    // Build query like: zone1_IpAddress:query*
    const solrQuery = solrClient.query()
      .q(`${dynamicFieldName}:${query}*`);

    return new Promise((resolve, reject) => {
      solrClient.search(solrQuery, (solrErr, result) => {
        if (solrErr) {
          console.error('Error searching in Solr:', solrErr);
          reject('Error searching');
        } else {
          const searchResults = result.response.docs.map(doc => ({
            IpAddress: doc[dynamicFieldName]
          }));
          resolve(searchResults);
        }
      });
    });
  } catch (error) {
    console.error('Error searching in IpAddress List:', error.message);
    throw error;
  }
};

exports.searchADMac = async (query, solrClient) => {
  try {
    if (!query || query.length > 50) {
      throw new Error('Invalid search query');
    }

    const dynamicFieldName = `AD_Mac`;

    const solrQuery = solrClient.query()
      .q(`${dynamicFieldName}:${query}*`);

    return new Promise((resolve, reject) => {
      solrClient.search(solrQuery, (solrErr, result) => {
        if (solrErr) {
          console.error('Error searching in Solr:', solrErr);
          reject('Error searching');
        } else {
          const searchResults = result.response.docs.map(doc => ({
            mac: doc[dynamicFieldName]
          }));
          resolve(searchResults);
        }
      });
    });
  } catch (error) {
    console.error('Error searching in Mac List:', error.message);
    throw error;
  }
};


exports.searchADHostName = async (query, solrClient) => {
  try {
    if (!query || query.length > 50) {
      throw new Error('Invalid search query');
    }

    const dynamicFieldName = `AD_Hostname`;

    const solrQuery = solrClient.query()
      .q(`${dynamicFieldName}:${query}*`);

    return new Promise((resolve, reject) => {
      solrClient.search(solrQuery, (solrErr, result) => {
        if (solrErr) {
          console.error('Error searching in Solr:', solrErr);
          reject('Error searching');
        } else {
          const searchResults = result.response.docs.map(doc => ({
            hostName: doc[dynamicFieldName]
          }));
          resolve(searchResults);
        }
      });
    });
  } catch (error) {
    console.error('Error searching in Mac List:', error.message);
    throw error;
  }
};