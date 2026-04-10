const _ = require('lodash');
const { QueryTypes } = require('sequelize');
const tableAlias = require("../../../../config/tableAlias");
const sequelize = require("../../../../core/mysql-db.js");

const owaspVulnTable = tableAlias.owaspVuln;
const typoSquatTable = tableAlias.typoSquat;   
const leakedCredsTable = tableAlias.leakedCreds;
const domainEnum = tableAlias.domainEnum;

exports.domainNameValidation = async (req, res, next) => {
  try {
    const { domainName } = req.query;
    let errors = [];

    // Basic validation
    if (_.isEmpty(domainName)) {
      errors.push({ key: 'DomainName', message: 'DomainName is mandatory.' });
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: "False",
        message: 'Validation error.',
        errors,
      });
    }

    // Run queries in parallel
    const queries = [
      `SELECT DISTINCT DomainName FROM ${owaspVulnTable} WHERE IsActive = 1`,
      `SELECT DISTINCT DomainName FROM ${typoSquatTable} WHERE IsActive = 1`,
      `SELECT DISTINCT DomainName FROM ${leakedCredsTable} WHERE IsActive = 1`,
      `SELECT DISTINCT host FROM ${domainEnum} WHERE host IS NOT NULL`
    ];

    const [owaspRes, typoRes, leakedRes, domainRes] = await Promise.all(
      queries.map(q => sequelize.query(q, { type: QueryTypes.SELECT }))
    );

    // Build valid domain set
    const validDomainSet = new Set();

    // Push handler (fix applied: also handles r.host)
    const pushResults = (rows) => {
      if (!Array.isArray(rows)) return;

      rows.forEach(r => {
        if (!r) return;

        if (r.DomainName) {
          validDomainSet.add(String(r.DomainName).toLowerCase().trim());
        }

        if (r.host) {
          validDomainSet.add(String(r.host).toLowerCase().trim());
        }
      });
    };

    pushResults(owaspRes);
    pushResults(typoRes);
    pushResults(leakedRes);
    pushResults(domainRes);

    const validDomainsList = Array.from(validDomainSet);

    if (validDomainsList.length === 0) {
      return res.status(500).json({
        success: "False",
        message: 'No active domain names found in domain lookup tables. Please check DB/configuration.',
        errors: [],
      });
    }

    // Validate incoming domainName
    if (!validDomainSet.has(String(domainName).toLowerCase().trim())) {
      errors.push({
        key: 'DomainName',
        message: `Incorrect DomainName provided. Valid DomainNames: [${validDomainsList.join(', ')}]`
      });
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: "False",
        message: 'Validation error.',
        errors,
      });
    }

    next();
  } catch (err) {
    console.error('domainNameValidation error:', err);
    return res.status(500).json({
      success: "False",
      message: 'Internal Server Error while validating DomainName.',
      errors: [{ key: 'Internal', message: err.message || 'Unknown error' }]
    });
  }
};
