const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const VDRansomwareDataCisa = mysql.define(
    tableAlias.ransomwareDataCisa,
    {
        Id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
            },
        cveID: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
        cveYear: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        vulnerabilityName: {
            type: DataTypes.STRING(500),
            allowNull: true,
        },
        ransomwareStatus: {
            type: DataTypes.STRING(500),
            allowNull: true,
        },

        RansomwareName: {
            type: DataTypes.STRING(200),
            allowNull: true,
        },
        Varient: {
            type: DataTypes.STRING(200),
            allowNull: true,
        },
        AttackVector: {
            type: DataTypes.STRING(200),
            allowNull: true,
        },
        Encryption: {
            type: DataTypes.STRING(200),
            allowNull: true,
        },
        Explaination: {
            type: DataTypes.TEXT('long'),
            allowNull: true,
        },
        FirstKnownApperance: {
            type: DataTypes.INTEGER,
            allowNull: true,
        }
    },
    {
        tableName: tableAlias.ransomwareDataCisa,
        freezeTableName: true,
        schema: '',
        timestamps: false,
    }
);

module.exports = VDRansomwareDataCisa;
