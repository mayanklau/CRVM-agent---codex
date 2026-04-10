const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const scannerResult = mysql.define(
  tableAlias.scannerResult,
  {
    Id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false
    },
    ScannerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: tableAlias.scannerMaster,
        key: "Id",
      },
    },
    CpmAssetId: {
      type: DataTypes.STRING(255),
      allowNull: false,
      references: {
        model: tableAlias.assetMasterMain,
        key: "CpmAssetId",
      },
    },
    IpAddress: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    ScanRefNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: tableAlias.generateNewScanRefId,
        key: "Id",
      },
    },
    Severity: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    Protocol: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    Port: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    Name: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    Synopsis: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    Description: {
      type: DataTypes.TEXT('long'),
      allowNull: true,
    },
    Solution: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    ReferenceLink: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    CvssV2BaseScore: {
      type: DataTypes.DECIMAL(3, 1),
      allowNull: true,
    },
    CvssV2TemporalScore: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    CvssV2AttackVector: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    CvssV3BaseScore: {
      type: DataTypes.DOUBLE(4, 2),
      allowNull: true,
    },
    CvssV3TemporalScore: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    CvssV3AttackVector: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    CveId: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    Filename: {
      type: DataTypes.TEXT("medium"),
      allowNull: true,
    },
    AssociatedMalware: {
      type: DataTypes.TEXT("medium"),
      allowNull: true,
    },
    IPType: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    DNS: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    OS: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    ScannerPluginId: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    AgeCategory: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    ExploitAvailable: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },
    ZeroDay: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },
    scannerUspScore: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    StatusId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    IsException: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: 0,
    },
    VulnerabilityRiskAcceptanceUserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    VulnerabilityStartDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    VulnerabilityExpiryDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    VulnerabilityRiskAcceptanceCreationDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    VulnerabilityRiskAcceptanceReason: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    VulnerabilityRiskAcceptanceScannerId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    CreatedDate: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      allowNull: true,
    },
    UpdatedDate: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      onUpdate: DataTypes.NOW,
      allowNull: true,
    },
    IsActive: {
      type: DataTypes.TINYINT,
      defaultValue: 1,
      allowNull: true,
    },
  },
  {
    tableName: tableAlias.scannerResult,
    schema: "",
    timestamps: false,
  }
);

module.exports = scannerResult;