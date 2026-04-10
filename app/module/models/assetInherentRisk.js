const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const assetInherentRisk = mysql.define(
  tableAlias.assetInherentRisk,
  {
    Id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    CpmAssetId: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      references: {
        model: tableAlias.assetMasterMain,
        key: "CpmAssetId",
      },
    },
    Description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    AssetLocation: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    ZoneId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    PhysicalLocation: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    AssetOwner: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    DataCentreLocation: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    ProbabilityOfOccurrence: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
    },
    SeverityOfThreat: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    ClassificationLevel: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    AssetWeight: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    AssetCriticality: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    PrivilegesRequired: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },
    UserInteraction: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },
    HardwareOwnerEmail: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    AssignedUserEmail: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    Department: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    AssetReachability: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    OsCategory: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    ConfidentialityValue: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    AvailabilityValue: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    IntegrityValue: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    CompensatoryControl: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    HardwareType: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    SystemType: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    LicenseType: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    LicenseExpiryDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    ComplianceStatus: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    Barcode: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    QrCode: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    AcquisitionDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    MaintenanceSchedule: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    HardwareConfiguration: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    SoftwareConfiguration: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    WarrantExpiryDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    VendorName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    ComplianceCategory: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    BusinessUnits: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    Environment: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    SupplyChainCategory: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    ApiConfidentiality: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    ApiIntegrity: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    ApiAvailability: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    Classification: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    DataAvailability: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    DataIntegrity: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    DataConfidentiality: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    DbConfidentiality: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    DbIntegrity: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    DbAvailability: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    IsException: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: 0,
    },
    isActive: {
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
    },
  },
  {
    tableName: tableAlias.assetInherentRisk,
    schema: "",
    timestamps: false,
  }
);

module.exports = assetInherentRisk;
