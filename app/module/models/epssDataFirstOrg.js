const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const VDEpssDataFirstOrg = mysql.define(
    tableAlias.epssDataFirstOrg,
    {
        cveID: {
            type: DataTypes.STRING(50),
            allowNull: false,
            primaryKey: true,
        },
        cveYear: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        EPSSValue: {
            type: DataTypes.DECIMAL(20, 5),
            allowNull: true,
        },
        EPSSPercentile: {
            type: DataTypes.DOUBLE(20, 15),
            allowNull: true,
        }
    },
    {
        tableName: tableAlias.epssDataFirstOrg,
        schema: '',
        timestamps: false,
    }
);

module.exports = VDEpssDataFirstOrg;
