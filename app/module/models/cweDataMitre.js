const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const VDCWEDataMITRE = mysql.define(
    tableAlias.cweDataMitre,
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        CWEID: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        CWEName: {
            type: DataTypes.STRING(2000),
            allowNull: true,
        },
        weaknessAbstraction: {
            type: DataTypes.STRING(20),
            allowNull: true,
        },
        description: {
            type: DataTypes.TEXT('medium'),
            allowNull: true,
        },
        relatedWeakness: {
            type: DataTypes.STRING(2000),
            allowNull: true,
        },
        scope: {
            type: DataTypes.STRING(200),
            allowNull: true,
        },
        impact: {
            type: DataTypes.STRING(200),
            allowNull: true,
        },
        taxonomyMapping: {
            type: DataTypes.STRING(2000),
            allowNull: true,
        }
    },
    {
        tableName: tableAlias.cweDataMitre,
        schema: '',
        timestamps: false,
    }
);

module.exports = VDCWEDataMITRE;
