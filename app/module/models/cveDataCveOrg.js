const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");


const VDCVEDataCVEORG = mysql.define(
    tableAlias.cveDataCveOrg,
    {
        cveID: {
            type: DataTypes.STRING(50),
            allowNull: false,
            primaryKey: true,
        },
        cveYear: {
            type: DataTypes.INTEGER, // Sequelize does not have a YEAR type, using INTEGER
            allowNull: false,
        }
    },
    {
        tableName: tableAlias.cveDataCveOrg,
        schema: '',
        timestamps: false,
    }
);

module.exports = VDCVEDataCVEORG;
