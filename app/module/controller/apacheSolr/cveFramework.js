const Sequelize = require('sequelize');
const sequelize = require('../../../core/mysql-db')
const tableAlias = require("../../../config/tableAlias.js");
const scannerResult = tableAlias.scannerResult;
const assetMaster = tableAlias.assetMaster;

// Function to fetch CVE IDs from MySQL
exports.fetchCveIDsFromMySQL = async (zoneId,scannerId) => {
  try {
    const results = await sequelize.query(`SELECT distinct(CveId) as cveID FROM ${scannerResult} sr 
                                           Inner Join ${assetMaster} am on am.CpmAssetId = sr.CpmAssetId
                                           Where am.ZoneId = ${zoneId} and sr.ScannerId = ${scannerId}`, {
      type: Sequelize.QueryTypes.SELECT
    });
    return results;
  } catch (error) {
    console.error('Error fetching CVE IDs from MySQL:', error.message);
    throw error;
  }
};

// Function to perform search query against Solr
exports.searchCveID = async (query, solrClient,zoneId, scannerId) => {
  try {
    const dynamicFieldName = `zone${zoneId}_scanner${scannerId}_cveID`; 
    const solrQuery = solrClient.query()
      .q(`${dynamicFieldName}:${query}*`);

    return new Promise((resolve, reject) => {
      solrClient.search(solrQuery, (solrErr, result) => {
        if (solrErr) {
          console.error('Error searching in Solr:', solrErr);
          reject('Error searching');
        } else {
          const searchResults = result.response.docs.map(doc => ({
            cveId: doc[dynamicFieldName] 
          }));
          resolve(searchResults);
        }
      });
    });
  } catch (error) {
    console.error('Error searching in CVE framework:', error.message);
    throw error;
  }
};
