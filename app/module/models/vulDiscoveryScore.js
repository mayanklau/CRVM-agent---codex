const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const VulnerabilityDiscoveryScore = mysql.define(
    tableAlias.vulnerabilityDiscoveryScore,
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
        VulDiscoveryScore: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        IsActive: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: 1,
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
        }
    },
    {
        tableName: tableAlias.vulnerabilityDiscoveryScore,
        schema: '',
        timestamps: false,
    }
);

module.exports = VulnerabilityDiscoveryScore;
