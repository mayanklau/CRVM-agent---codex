const axios = require('axios');
const constant = require("../../../config/constant")

exports.clearIndexes = async (req, res, next) => {
  const { zoneId, scannerId } = req.query;
  try {
    const solrUrl = constant.solrDetails.solrUrl; // e.g. http://10.20.40.14:8983/solr/myindex/update?commit=true
    const deleteQuery = {
      delete: {
        query: `zone${zoneId}_IpAddress:*`
      }
    };

    const response = await axios.post(solrUrl, deleteQuery, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    res.status(200).json({ message: 'Documents deleted successfully', data: response.data });
  } catch (error) {
    console.log(error);
    
    console.error('Error deleting documents:', error.message);
    res.status(error.response?.status || 500).json({ error: error.message, details: error.response?.data });
  }
};


