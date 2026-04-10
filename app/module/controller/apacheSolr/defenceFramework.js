const Sequelize = require('sequelize');
const sequelize = require('../../../core/mysql-db')

// Function to fetch defend technique names from MySQL
exports.fetchDefendTechniqueNamesFromMySQL = async () => {
  try {
    const results = await sequelize.query('SELECT distinct(techniqueName) AS defendTechniqueName FROM VD_DEFEND_TECHNIQUE_TACTIC_DATA_MITRE', {
      type: Sequelize.QueryTypes.SELECT
    });
    return results;
  } catch (error) {
    console.error('Error fetching defend technique names from MySQL:', error.message);
    throw error;
  }
};

// Function to perform search query against Solr
exports.searchDefendTechniqueName = async (query, solrClient) => {
  try {
    const solrQuery = solrClient.query().q(`defendTechniqueName_auto:${query}*`);

    return new Promise((resolve, reject) => {
      solrClient.search(solrQuery, (solrErr, result) => {
        if (solrErr) {
          console.error('Error searching in Solr:', solrErr);
          reject('Error searching');
        } else {
          const searchResults = result.response.docs.map(doc => ({
            defendTechniqueName: doc.defendTechniqueName
          }));
          resolve(searchResults);
        }
      });
    });
  } catch (error) {
    console.error('Error searching in defence framework:', error.message);
    throw error;
  }
};
