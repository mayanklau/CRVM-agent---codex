const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const VDKevDataCisa = mysql.define(
    tableAlias.kevDataCisa,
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
        vulnerabilityName: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        published: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        remediationAction: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        dueDate: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        vendorProduct: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        knownRansomwareCampaignUse: {
            type: DataTypes.STRING(50),
            allowNull: true,
        }
    },
    {
        tableName: tableAlias.kevDataCisa,
        schema: '',
        timestamps: false,
    }
);

module.exports = VDKevDataCisa;
