const { Sequelize, DataTypes } = require("sequelize");
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const assetFinance = mysql.define(
  tableAlias.assetFinance,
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
      }
    },
    AssetCost: {
      type: DataTypes.DECIMAL(18, 2),
      allowNull: false,
    },
    CompensatoryControlCost: {
      type: DataTypes.DECIMAL(18, 2),
      allowNull: true,
    },
    TotalYearsEnrolled: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    DepreciationYoYPercent: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
    },
    AssetReachability: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    AssetWeight: {
      type: DataTypes.DECIMAL(10, 2),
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
    EconomicCapital: {
      type: DataTypes.DECIMAL(18, 2),
      allowNull: true,
    },
    ImpactPerHour: {
      type: DataTypes.DECIMAL(18, 2),
      allowNull: true,
    },
    AssetCriticality: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    AssetDownTimeHours: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    ThreatProtectionLevel: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    FrequencyOfThreatIncident: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    SecurityControlsCost: {
      type: DataTypes.DECIMAL(18, 2),
      allowNull: true,
    },
    ProbabilityOfThreatIncident: {
      type: DataTypes.DECIMAL(5, 4),
      allowNull: true,
    },
    RecoveryTimeObjective: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    RecoveryPointObjective: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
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
    IsActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: 1,
    },
  },
  {
    tableName: tableAlias.assetFinance,
    schema: "",
    timestamps: false, // Set to false since you’re using explicit CreatedAt/UpdatedAt
  }
);

module.exports = assetFinance;
