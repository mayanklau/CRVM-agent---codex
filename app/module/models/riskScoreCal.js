const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const AssetCytwinScoreCal = mysql.define(
    tableAlias.assetCytwinScoreCal,
    {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        AssetFkId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: tableAlias.assetMaster,
                key: 'Id',
            },
        },
        ScannerId: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        ScanRefNumber: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        EnvScore: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        VulDiscoveryScore: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        CytwinRiskScore: {
            type: DataTypes.STRING,
            allowNull: true,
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
        IsActive: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: 1,
        },
    },
    {
        tableName: tableAlias.assetCytwinScoreCal,
        schema: '',
        timestamps: false,
    }
);

module.exports = AssetCytwinScoreCal;
