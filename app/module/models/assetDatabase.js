const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const AssetDatabase = mysql.define(
    tableAlias.assetDatabase,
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
        Name: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Type: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: tableAlias.assetDatabaseType, 
                key: 'Id',
            },
        },
        Version: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Owner: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        BusinessUnit: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        DatabaseClassification: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        RegulatoryCompliance: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        DataSensitivityLevel: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        DataEncryption: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        DatabaseSize: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        DatabaseLocation: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        DatabaseBackupStrategy: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        AccessControl: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Dependencies: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        MaintenanceSchedule: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Monitoring: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        AuditTrail: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Archive: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        PurgingPolicy: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        HighAvailabilityStrategy: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        DisasterRecoveryPlan: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        DatabaseIntegration: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        DatabaseLicensing: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Remarks: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        ConfidentialityCIA: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        IntegrityCIA: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        AvailabilityCIA: {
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
        },
    },
    {
        tableName: tableAlias.assetDatabase,
        schema: '',
        timestamps: false,
    },
);

module.exports = AssetDatabase;
