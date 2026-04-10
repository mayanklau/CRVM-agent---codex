const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const Api = mysql.define(
    tableAlias.assetApi,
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
        FieldNames: {
            type: DataTypes.STRING(1024),  
            allowNull: true,
        },
        APIName: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        APIDescription: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        APIVersion: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        APIEndpoint: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        AuthenticationMethod: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        APIOwner: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        BusinessUnit: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        UsageRights: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        SecurityMeasures: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        APIDocumentationInfo: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        DependencyInformation: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        ComplianceStatus: { 
            type: DataTypes.STRING,
            allowNull: true,
        },
        APILifecycleStage: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        MonitoringAndAnalytics: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        SLA: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        RateLimitsQuotas: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        ScalabilityInformation: {  
            type: DataTypes.STRING,
            allowNull: true,
        },
        VersioningStrategy: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        ChangeManagementProcess: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        TestingAndSandboxEnvironment: {  
            type: DataTypes.STRING,
            allowNull: true,
        },
        CostAndBillingInformation: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        PerformanceMetrics: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        ErrorHandlingAndLogging: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        AuditingAndLogging: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        BackupAndRedundancy: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        FailoverAndDisasterRecovery: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        IntegrationWithOtherSystems: {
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
        Remarks: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        IsActive: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: 1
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
        tableName: tableAlias.assetApi,
        schema: '',
        timestamps: false,
    },
);

module.exports = Api;
