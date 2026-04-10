const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const asset = mysql.define(
  tableAlias.asset,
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
    SerialNumber: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    BarCode: {
      type: DataTypes.STRING,
      allowNull: true
    },
    QRCode: {
        type: DataTypes.STRING,
        allowNull: true
    },
    PropertyType: {
        type: DataTypes.STRING,
        allowNull: true
    },
    AssetType: {
        type: DataTypes.STRING,
        allowNull: true
    },
    AssetCategory: {
        type: DataTypes.STRING,
        allowNull: true
    },
    SystemSoftwareType: {
        type: DataTypes.STRING,
        allowNull: true
    },
    IntellectualProperty: {
        type: DataTypes.STRING,
        allowNull: true
    },
    AssetRiskClassification: {
        type: DataTypes.STRING,
        allowNull: true
    },
    Severity: {
        type: DataTypes.STRING,
        allowNull: true
    },
    ComplianceLevel: {
        type: DataTypes.STRING,
        allowNull: true
    },
    ComplianceCategory: {
        type: DataTypes.STRING,
        allowNull: true
    },
    ClassificationLevel: {
        type: DataTypes.STRING,
        allowNull: true
    },
    DataEncryptionlevel: {
        type: DataTypes.STRING,
        allowNull: true
    },
    AccessLevels: {
        type: DataTypes.STRING,
        allowNull: true
    },
    RBAC: {
        type: DataTypes.STRING,
        allowNull: true
    },
    Owner: {
        type: DataTypes.STRING,
        allowNull: true
    },
    BusinessUnit: {
        type: DataTypes.STRING,
        allowNull: true
    },
    Environment: {
        type: DataTypes.STRING,
        allowNull: true
    },
    DataCenterLocation: {
        type: DataTypes.STRING,
        allowNull: true
    },
    UsageType: {
        type: DataTypes.STRING,
        allowNull: true
    },
    MonetaryValue: {
        type: DataTypes.STRING,
        allowNull: true
    },
    BusinessValue: {
        type: DataTypes.STRING,
        allowNull: true
    },
    CriticalityLevel: {
        type: DataTypes.STRING,
        allowNull: true
    },
    DependencyLevel: {
        type: DataTypes.STRING,
        allowNull: true
    },
    SupplyChainCategory: {
        type: DataTypes.STRING,
        allowNull: true
    },
    IntegrationPoints: {
        type: DataTypes.STRING,
        allowNull: true
    },
    AdditionalAttributes: {
        type: DataTypes.STRING,
        allowNull: true
    },
    ProbabilityOfOccurence: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    SeverityOfthreat: {
        type: DataTypes.STRING,
        allowNull: true
    },
    IsActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: 1,
    },
    CreatedDate: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: new Date(),
    },
    UpdatedDate: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: new Date(),
    }
  },
  {
    tableName: tableAlias.asset,
    schema: "",
    timestamps: false,
  }
);

module.exports = asset;
