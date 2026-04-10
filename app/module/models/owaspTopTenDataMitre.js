const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const VDOwaspTopTenDataMitre = mysql.define(
    tableAlias.owaspTopTen,
    {
        id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true,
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
            type: DataTypes.TEXT,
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
        },
    },
    {
        tableName: tableAlias.owaspTopTen,
        schema: '',
        timestamps: false,
    }
);

module.exports = VDOwaspTopTenDataMitre;
