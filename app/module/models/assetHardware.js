const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const assetHardware = mysql.define(
  tableAlias.assetHardware,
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
    IpAddress: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    SerialNumber: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    Barcode: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    QRcode: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    HardwareType: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: tableAlias.assetHardwareType,
        key: "Id",
      },
    },
    Description: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    PhysicalLocation: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    GeographicalCoordinates: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    Owner: {
      type: DataTypes.STRING,
      allowNull: true
      // references: {
      //   model: tableAlias.assetHumanResource,
      //   key: "Id",
      // },
    },
    AcquistiionDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    Cost: {
      type: DataTypes.STRING(255),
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
    AssetLocation: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    AssetComplexity: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    PrivilegesRequired: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    UserInteraction: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Depreciation: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    SystemType: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    MaintenanceSchedule: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    ServiceHistory: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    LicenseInformation: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    ComplianceStatus: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    HardwareConfiguration: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    SoftwareConfiguration: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    MACAddress: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    AssignedUser: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: tableAlias.assetHumanResource,
        key: 'Id',
      },
    },
    UserHistory: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    LifecycleStage: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    RiskAssessment: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    SecurityControls: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    WarrantyStatus: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    WarrantExpiryDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    ManualAndDocumentInfo: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    AssetPhotoInfo: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    VendorName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    VendorContact: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    DisposalMethod: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    DisposalDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    MonitoringInformation: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    AlertsAndNotifications: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    IntegrationPoints: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    Remarks: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    IsException: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
    },
    IpRiskAcceptanceUserId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: tableAlias.user,
        key: 'Id',
      },
    },
    IpRiskAcceptanceScannerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: tableAlias.scannerMaster,
        key: 'Id',
      },
    },
    IpExpiryDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    IpStartDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    IpRiskAcceptanceCreationDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    IpRiskAcceptanceReason: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    CompensatoryControl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    AssetReachability: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    AssetCriticality: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    Department: {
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
    tableName: tableAlias.assetHardware,
    schema: "",
    timestamps: false,
  }
);

module.exports = assetHardware;

 