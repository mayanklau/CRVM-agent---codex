const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");
 
const crqAssetData = mysql.define(
    tableAlias.crqAssetData,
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
                key: "Id",
            },
        },
        SecurityDomainId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: tableAlias.crqSecurityDomainScore,
                key: "Id",
            },
        },
        AssetValue: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        CompensatoryControl: {
            type: DataTypes.STRING(500),
            allowNull: true,
        },
        CompensatoryControlAmount: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        TotalCompensatoryControlNumbers: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        ALE_b: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        ALE_a: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        CapitalSecurity: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        ActualLossMagnitude: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        ExpectedLossMagnitude: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        TotalYear: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        Depreciation: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        EconomicCapital: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        NumberOfPastIncidents: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        TotalObservedPeriod: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        ThreatExposure: {
            type: DataTypes.STRING(500),
            allowNull: true,
        },
        AssetReachability: {
            type: DataTypes.STRING(500),
            allowNull: true,
        },
        AssetWeight: {
            type: DataTypes.STRING(500),
            allowNull: true,
        },
        AssetCriticality: {
            type: DataTypes.STRING(500),
            allowNull: true,
        },
        SecurityCost: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        EstimatedLossPerEvent: {
            type: DataTypes.INTEGER,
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
        tableName: tableAlias.crqAssetData,
        schema: "",
        timestamps: false,
    }
);
 
module.exports = crqAssetData;