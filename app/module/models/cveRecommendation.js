const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const VDCVEDataNVD = mysql.define(
    tableAlias.cveNvdRecommendation,
    {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
            },
        CveId: {
            type: DataTypes.STRING(50),
            allowNull: false,
            primaryKey: true,
        },
        Description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        Severity: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        Owasp: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        Recommendation: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        NvdUrl: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        ReferenceUrl: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        IsActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        },
        CreatedDate: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
        },
        UpdatedDate: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
                onUpdate: DataTypes.NOW,
        },
    },
    {
        tableName: tableAlias.cveNvdRecommendation,
        schema: '',
        timestamps: false,
    }
);

module.exports = VDCVEDataNVD;
