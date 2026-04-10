const Sequelize = require('sequelize');
const constant = require("../../config/constant");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const AssetData = mysql.define(
    tableAlias.assetData,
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
            }
        },
        Name: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Type: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Owner: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: tableAlias.assetHumanResource,
                key: 'Id',
            }
        },
        BusinessUnit: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Classification: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: tableAlias.assetDataClassifiaction,
                key: 'Id',
            }
        },
        RegulatoryCompliance: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        DataSensitivityLevel: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        DataEncryptionLevel: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        DataRetentionPolicy: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        DataUsageRights: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        DataLifecycleStage: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        DataStorageLocation: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        DataBackup: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Recovery: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        DependencyInformation: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        DataQualityAssessment: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        DataOwnershipInformation: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        UsageMonitoring: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        UsageMetrics: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        ComplianceRecord: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        ArchivingStrategy: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        DataDestructionMethod: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        DataAuditTrail: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        DataRecoveryPlan: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        DataIntegrationInformation: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        EncryptionKeys: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        AvailabilityCIA: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        IntegrityCIA: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        ConfidentialityCIA: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Weight: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Remarks: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        IsActive: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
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
        tableName: tableAlias.assetData,
        schema: '',
        timestamps: false,
    }
);

module.exports = AssetData;
