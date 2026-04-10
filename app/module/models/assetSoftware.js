const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const assetSoftware = mysql.define(
  tableAlias.assetSoftware,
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
    SoftwareName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    Version: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    OSCategory: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    HostFQDN: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    Vendor: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    VendorContactInformation: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    LicenseType: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: tableAlias.assetLicenseType,
        key: "Id",
      },
    },
    LicenseKey: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    LicenseExpiryDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    InstallationDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    SupportAndMaintenance: {
      type: DataTypes.STRING(255),
      allowNull: true,
    }, UsageRights: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    Price: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    PurchaseOrderNumber: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    Location: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    OperatingSystemCompatibility: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    HardwareRequirements: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    UserInformation: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: tableAlias.assetHumanResource,
        key: 'Id'
      }
    },
    InstallationPath: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    Dependencies: {
      type: DataTypes.STRING(1024),
      allowNull: true,
    },
    ConfigurationSettings: {
      type: DataTypes.STRING(1024),
      allowNull: true,
    },
    CustomizationDetails: {
      type: DataTypes.STRING(1024),
      allowNull: true,
    },
    SecurityMesaures: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    Upgrades: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    RenewalDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    UsageMetrics: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    ComplianceStatus: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    SystemType: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    EOLInformation: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    DocumentInfo: {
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
      defaultValue: 1,
    },
    CreatedDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    },
    UpdatedDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    },
  },
  {
    tableName: tableAlias.assetSoftware,
    schema: "",
    timestamps: false,
  }
);

module.exports = assetSoftware;
