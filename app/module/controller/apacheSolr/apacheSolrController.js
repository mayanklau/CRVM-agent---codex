const constant = require("../../../config/constant");
const loggerObj = require("../../../core/logger.js");
const SolrNode = require('solr-node');
const attackFramework = require("./attackFramework.js");
const defenceFramework = require("./defenceFramework.js");
const cveFramework = require("./cveFramework.js");
const vulnerabilityTitle = require("./vulnerabilityTitle.js")
const ipAddress = require("../../controller/apacheSolr/ipController.js")

// Solr connection configuration
const solrClient = new SolrNode({
  host: constant.solrDetails.host,
  port: constant.solrDetails.port,
  core: constant.solrDetails.core,
  protocol: constant.solrDetails.protocol,
});

// Function to check if a record exists in Solr
async function checkIfExistsInSolr(value, fieldName) {
  const solrQuery = solrClient.query().q(`${fieldName}:"${value}"`);
  return new Promise((resolve, reject) => {
    solrClient.search(solrQuery, (solrErr, result) => {
      if (solrErr) {
        console.error('Error searching in Solr:', solrErr);
        reject(solrErr);
      } else {
        resolve(result.response.numFound > 0);
      }
    });
  });
}

// Function to index data into Solr
async function indexDataIntoSolr(data) {
  try {
    const document = {
      ...data,
    };

    //console.log('Document to be indexed:', document);

    await new Promise((resolve, reject) => {
      solrClient.update(document, (solrErr, result) => {
        if (solrErr) {
          console.error('Error indexing data into Solr:', solrErr);
          reject(solrErr);
        } else {
          //console.log('Document indexed into Solr successfully:', result);
          resolve(result);
        }
      });
    });
  } catch (error) {
    console.error('Error indexing data into Solr:', error);
    throw error;
  }
}

exports.indexIpAddress = async (req, res, next) => {
  let { isfirsttime } = req.params;
  let { zoneId } = req.query;
  try {
    const IpAddress = await ipAddress.fetchIpAddresssFromMySQL(zoneId);

    for (const row of IpAddress) {
      const dynamicFieldName = `zone${zoneId}_IpAddress`;
      if (isfirsttime == undefined || isfirsttime == 0) {
        const exists = await checkIfExistsInSolr(row.IpAddress, dynamicFieldName);
        //console.log(indexDataIntoSolr)
        if (!exists) {
          const dataToIndex = {
            [dynamicFieldName]: row.IpAddress,
            zoneId: zoneId
          };
          await indexDataIntoSolr(dataToIndex);
        }
      } else {
        const dataToIndex = {
          [dynamicFieldName]: row.IpAddress,
          zoneId: zoneId
        };
        await indexDataIntoSolr(dataToIndex);
      }

    }

    return res.status(200).json({ message: "success" });
  } catch (error) {
    //console.log("Error is:", error);
    loggerObj.writeLogError('indexVulnerabilityTitle', error.message, error.statusCode, error.stack);
    return res.status(500).json({ error: error.message });
  }
};

exports.indexVulnerabilityTitle = async (req, res, next) => {
  let { isfirsttime } = req.params;
  let { zoneId, scannerId } = req.query;
  try {
    const VulnerabilityTitles = await vulnerabilityTitle.fetchVulnerablityTitleFromMySQL(zoneId, scannerId);

    for (const row of VulnerabilityTitles) {

      const dynamicFieldName = `zone${zoneId}_scanner${scannerId}_vulnerabilityTitle`;

      if (isfirsttime == undefined || isfirsttime == 0) {
        const exists = await checkIfExistsInSolr(row.VulnerabilityTitle, dynamicFieldName);
        //console.log(indexDataIntoSolr)
        if (!exists) {
          const dataToIndex = {
            [dynamicFieldName]: row.VulnerabilityTitle,
            zoneId: zoneId,
            scannerId: scannerId
          };
          await indexDataIntoSolr(dataToIndex);
        }
      } else {
        const dataToIndex = {
          [dynamicFieldName]: row.VulnerabilityTitle,
          zoneId: zoneId,
          scannerId: scannerId
        };
        await indexDataIntoSolr(dataToIndex);
      }

    }

    return res.status(200).json({ message: "success" });
  } catch (error) {
    //console.log("Error is:", error);
    loggerObj.writeLogError('indexVulnerabilityTitle', error.message, error.statusCode, error.stack);
    return res.status(500).json({ error: error.message });
  }
};

exports.indexAttackTechnique = async (req, res, next) => {
  let { isfirsttime } = req.params;
  try {
    const techniqueNames = await attackFramework.fetchTechniqueNamesFromMySQL();

    for (const row of techniqueNames) {
      if (isfirsttime == undefined || isfirsttime == 0) {
        const exists = await checkIfExistsInSolr(row.techniqueName, 'techniqueName');
        //console.log(indexDataIntoSolr)
        if (!exists) {
          await indexDataIntoSolr({ techniqueName: row.techniqueName });
        }
      } else {
        await indexDataIntoSolr({ techniqueName: row.techniqueName });
      }

    }

    return res.status(200).json({ message: "success" });
  } catch (error) {
    //console.log("Error is:", error);
    loggerObj.writeLogError('indexAttackTechnique', error.message, error.statusCode, error.stack);
    return res.status(500).json({ error: error.message });
  }
};

exports.indexdefenceTechnique = async (req, res, next) => {
  let { isfirsttime } = req.params;
  try {
    const defendTechniqueNames = await defenceFramework.fetchDefendTechniqueNamesFromMySQL();
    for (const row of defendTechniqueNames) {
      if (isfirsttime == undefined || isfirsttime == 0) {
        const exists = await checkIfExistsInSolr(row.defendTechniqueName, 'defendTechniqueName');
        //console.log(indexDataIntoSolr)
        if (!exists) {
          await indexDataIntoSolr({ defendTechniqueName: row.defendTechniqueName });
        }
      } else {
        await indexDataIntoSolr({ defendTechniqueName: row.defendTechniqueName });
      }

    }
    return res.status(200).json({ message: "success" });
  } catch (error) {
    //console.log("Error is:", error);
    loggerObj.writeLogError('indexdefenceTechnique', error.message, error.statusCode, error.stack);
    return res.status(500).json({ error: error.message });
  }
};

exports.indexCveData = async (req, res, next) => {
  let { isfirsttime } = req.params;
  let { zoneId, scannerId } = req.query;
  try {
    const cveIDs = await cveFramework.fetchCveIDsFromMySQL(zoneId, scannerId);

    for (const row of cveIDs) {
      const dynamicFieldName = `zone${zoneId}_scanner${scannerId}_cveID`;
      if (isfirsttime == undefined || isfirsttime == 0) {
        const exists = await checkIfExistsInSolr(row.cveID, dynamicFieldName);
        if (!exists) {
          const dataToIndex = {
            [dynamicFieldName]: row.cveID,
            zoneId: zoneId,
            scannerId: scannerId
          };
          await indexDataIntoSolr(dataToIndex);
        }
      } else {
        const dataToIndex = {
          [dynamicFieldName]: row.cveID,
          zoneId: zoneId,
          scannerId: scannerId
        };
        await indexDataIntoSolr(dataToIndex);
      }
    }
    return res.status(200).json({ message: "success" });
  } catch (error) {
    //console.log("Error is:", error);
    loggerObj.writeLogError('indexCveData', error.message, error.statusCode, error.stack);
    return res.status(500).json({ error: error.message });
  }
};


exports.searchIpAddress = async (req, res, next) => {
  let { query, zoneId } = req.query;
  try {
    if (query) {
      const IpAddressResult = await ipAddress.searchIpAddress(query, solrClient, zoneId);
      return res.status(200).json({
        message: "success",
        result: IpAddressResult
      });
    } else {
      return res.status(422).json({ error: "invalid query" });
    }
  } catch (error) {
    //console.log("Error is:", error);
    loggerObj.writeLogError('searchIpAddress', error.message, error.statusCode, error.stack);
    return res.status(500).json({ error: error.message });
  }
};
exports.searchVulnerabilityTitle = async (req, res, next) => {
  let { query, zoneId, scannerId } = req.query;
  try {
    if (query) {
      const titleResult = await vulnerabilityTitle.searchVulnerability(query, solrClient, zoneId, scannerId);
      return res.status(200).json({
        message: "success",
        result: titleResult
      });
    } else {
      return res.status(422).json({ error: "invalid query" });
    }
  } catch (error) {
    //console.log("Error is:", error);
    loggerObj.writeLogError('searchVulnerabilityTitle', error.message, error.statusCode, error.stack);
    return res.status(500).json({ error: error.message });
  }
};

exports.searchAttackTechnique = async (req, res, next) => {
  let { query } = req.query;
  try {
    if (query) {
      const attackResults = await attackFramework.searchTechniqueName(query, solrClient);
      return res.status(200).json({
        message: "success",
        result: attackResults
      });
    } else {
      return res.status(422).json({ error: "invalid query" });
    }
  } catch (error) {
    //console.log("Error is:", error);
    loggerObj.writeLogError('searchAttackTechnique', error.message, error.statusCode, error.stack);
    return res.status(500).json({ error: error.message });
  }
};

exports.searchdefenceTechnique = async (req, res, next) => {
  let { query } = req.query;
  try {
    if (query) {
      const defendResults = await defenceFramework.searchDefendTechniqueName(query, solrClient);
      return res.status(200).json({
        message: "success",
        result: defendResults
      });
    } else {
      return res.status(422).json({ error: "invalid query" });
    }
  } catch (error) {
    //console.log("Error is:", error);
    loggerObj.writeLogError('searchdefenceTechnique', error.message, error.statusCode, error.stack);
    return res.status(500).json({ error: error.message });
  }
};

exports.searchCveData = async (req, res, next) => {
  let { query, zoneId, scannerId } = req.query;
  try {
    if (query) {
      const cveResults = await cveFramework.searchCveID(query, solrClient, zoneId, scannerId);

      return res.status(200).json({
        message: "success",
        result: cveResults
      });
    } else {
      return res.status(422).json({ error: "invalid query" });
    }
  } catch (error) {
    //console.log("Error is:", error);
    loggerObj.writeLogError('searchCveData', error.message, error.statusCode, error.stack);
    return res.status(500).json({ error: error.message });
  }
};


exports.indexAutoDisIpAddress = async (req, res, next) => {
  let { isfirsttime } = req.params;
  try {
    const IpAddress = await ipAddress.fetchADIpAddresssFromMySQL();

    for (const row of IpAddress) {
      const dynamicFieldName = `AD_IpAddress`;
      if (isfirsttime == undefined || isfirsttime == 0) {
        const exists = await checkIfExistsInSolr(row.ip, dynamicFieldName);
        //console.log(indexDataIntoSolr)
        if (!exists) {
          const dataToIndex = {
            [dynamicFieldName]: row.ip,
          };
          await indexDataIntoSolr(dataToIndex);
        }
      } else {
        const dataToIndex = {
          [dynamicFieldName]: row.ip
        };
        await indexDataIntoSolr(dataToIndex);
      }

    }

    return res.status(200).json({ message: "success" });
  } catch (error) {
    //console.log("Error is:", error);
    loggerObj.writeLogError('indexAutoDisIpAddress', error.message, error.statusCode, error.stack);
    return res.status(500).json({ error: error.message });
  }
};


exports.indexAutoDisMac = async (req, res, next) => {
  let { isfirsttime } = req.params;
  try {
    const Mac = await ipAddress.fetchADMacAddresssFromMySQL();

    for (const row of Mac) {
      const dynamicFieldName = `AD_Mac`;
      if (isfirsttime == undefined || isfirsttime == 0) {
        const exists = await checkIfExistsInSolr(row.mac, dynamicFieldName);
        //console.log(indexDataIntoSolr)
        if (!exists) {
          const dataToIndex = {
            [dynamicFieldName]: row.mac,
          };
          await indexDataIntoSolr(dataToIndex);
        }
      } else {
        const dataToIndex = {
          [dynamicFieldName]: row.mac
        };
        await indexDataIntoSolr(dataToIndex);
      }

    }

    return res.status(200).json({ message: "success" });
  } catch (error) {
    //console.log("Error is:", error);
    loggerObj.writeLogError('indexAutoDisMac', error.message, error.statusCode, error.stack);
    return res.status(500).json({ error: error.message });
  }
};

exports.indexAutoDisHostname = async (req, res, next) => {
  let { isfirsttime } = req.params;
  try {
    const Hostname = await ipAddress.fetchADHostNameFromMySQL();

    for (const row of Hostname) {
      const dynamicFieldName = `AD_Hostname`;
      if (isfirsttime == undefined || isfirsttime == 0) {
        const exists = await checkIfExistsInSolr(row.Hostname, dynamicFieldName);
        //console.log(indexDataIntoSolr)
        if (!exists) {
          const dataToIndex = {
            [dynamicFieldName]: row.Hostname,
          };
          await indexDataIntoSolr(dataToIndex);
        }
      } else {
        const dataToIndex = {
          [dynamicFieldName]: row.Mac
        };
        await indexDataIntoSolr(dataToIndex);
      }

    }

    return res.status(200).json({ message: "success" });
  } catch (error) {
    //console.log("Error is:", error);
    loggerObj.writeLogError('indexAutoDisMac', error.message, error.statusCode, error.stack);
    return res.status(500).json({ error: error.message });
  }
};



exports.searchAdIpAddress = async (req, res, next) => {
  let { query } = req.query;
  try {
    if (query) {
      const IpAddressResult = await ipAddress.searchADIpAddress(query, solrClient);
      return res.status(200).json({
        message: "success",
        result: IpAddressResult
      });
    } else {
      return res.status(422).json({ error: "invalid query" });
    }
  } catch (error) {
    //console.log("Error is:", error);
    loggerObj.writeLogError('searchIpAddress', error.message, error.statusCode, error.stack);
    return res.status(500).json({ error: error.message });
  }
};


exports.searchAdMac = async (req, res, next) => {
  let { query, zoneId } = req.query;
  try {
    if (query) {
      const MacResult = await ipAddress.searchADMac(query, solrClient);
      return res.status(200).json({
        message: "success",
        result: MacResult
      });
    } else {
      return res.status(422).json({ error: "invalid query" });
    }
  } catch (error) {
    //console.log("Error is:", error);
    loggerObj.writeLogError('searchIpAddress', error.message, error.statusCode, error.stack);
    return res.status(500).json({ error: error.message });
  }
};

exports.searchAdHostname = async (req, res, next) => {
  let { query, zoneId } = req.query;
  try {
    if (query) {
      const HostNameResult = await ipAddress.searchADHostName(query, solrClient);
      return res.status(200).json({
        message: "success",
        result: HostNameResult
      });
    } else {
      return res.status(422).json({ error: "invalid query" });
    }
  } catch (error) {
    //console.log("Error is:", error);
    loggerObj.writeLogError('searchIpAddress', error.message, error.statusCode, error.stack);
    return res.status(500).json({ error: error.message });
  }
};