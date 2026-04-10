const _ = require('lodash');
const { QueryTypes } = require('sequelize');
const tableAlias = require("../../../../config/tableAlias");
const sequelize = require("../../../../core/mysql-db.js");

const owaspVulnTable = tableAlias.owaspVuln;
const typoSquatTable = tableAlias.typoSquat;   
const leakedCredsTable = tableAlias.leakedCreds;

exports.domainNameValidation = async (req, res, next) => {
  try {
    const { domainName } = req.query;
    let errors = [];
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

    const queries = [
      `SELECT DISTINCT DomainName AS DomainName FROM ${owaspVulnTable} WHERE IsActive=1`,
      `SELECT DISTINCT DomainName AS DomainName FROM ${typoSquatTable} WHERE IsActive=1`,
      `SELECT DISTINCT DomainName AS DomainName FROM ${leakedCredsTable} WHERE IsActive=1`,
    ];

    const [owaspRes, typoRes, leakedRes] = await Promise.all(
      queries.map(q => sequelize.query(q, { type: QueryTypes.SELECT }))
    );

    const validDomainSet = new Set();

    const pushResults = (rows) => {
      if (Array.isArray(rows)) {
        rows.forEach(r => {
          if (r && r.DomainName) {
            validDomainSet.add(String(r.DomainName).toLowerCase());
          }
        });
      }
    };

    pushResults(owaspRes);
    pushResults(typoRes);
    pushResults(leakedRes);

    const validDomainsList = Array.from(validDomainSet);

    if (validDomainsList.length === 0) {
      return res.status(500).json({
        success: "False",
        message: 'No active domain names found in domain lookup tables. Please check DB/configuration.',
        errors: [],
      });
    }

    if (!validDomainSet.has(String(domainName).toLowerCase())) {
      errors.push({
        key: 'DomainName',
        message: `Incorrect DomainName provided. Valid DomainName values: [${validDomainsList.join(', ')}]`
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
