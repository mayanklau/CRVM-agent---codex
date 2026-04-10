const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const VulScoreDiscoveryCal = mysql.define(
    tableAlias.vulScoreDiscoveryCal,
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
        CVSSScore: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        KEVScore: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        RansomwareScore: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        OWSAPTopTenScore: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        EPSSScore: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        ExploitDbScore: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        CWEScore: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Sum: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        VulDiscoveryScore: {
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
        tableName: tableAlias.vulScoreDiscoveryCal,
        schema: '',
        timestamps: false,
    }
);

module.exports = VulScoreDiscoveryCal;
