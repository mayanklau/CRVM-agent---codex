const Sequelize = require('sequelize');
const sequelize = require('../../../core/mysql-db')
// Function to fetch technique names from MySQL
exports.fetchTechniqueNamesFromMySQL = async () => {
  try {
    const results = await sequelize.query('SELECT distinct(techniqueName) as techniqueName FROM VD_ATTACK_TECHNIQUE_DATA_MITRE', {
      type: Sequelize.QueryTypes.SELECT
    });
    return results;
  } catch (error) {
    console.error('Error fetching technique names from MySQL:', error.message);
    throw error;
  }
};

// Function to perform search query against Solr
exports.searchTechniqueName = async (query, solrClient) => {
  try {
    const solrQuery = solrClient.query().q(`techniqueName_auto:${query}*`);

    return new Promise((resolve, reject) => {
      solrClient.search(solrQuery, (solrErr, result) => {
        if (solrErr) {
          console.error('Error searching in Solr:', solrErr);
          reject('Error searching');
        } else {
          const searchResults = result.response.docs.map(doc => ({
            techniqueName: doc.techniqueName
          }));
          resolve(searchResults);
        }
      });
    });
  } catch (error) {
    console.error('Error searching in attack framework:', error.message);
    throw error;
  }
};
