const sequelize = require("sequelize");
const { DataTypes } = sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const crqMaster = mysql.define(
  tableAlias.crqMaster,
  {
    Id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },

    CategoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    TotalAssetCost: {
      type: DataTypes.DECIMAL(10, 4),
    },
    CompensatoryControlCost: {
      type: DataTypes.DECIMAL(10, 4),
    },
    TotalYear: {
      type: DataTypes.DECIMAL(10, 4),
    },
    Depreciation: {
      type: DataTypes.DECIMAL(10, 4),
    },
    NumberOfPastIncidents: {
      type: DataTypes.DECIMAL(10, 4),
    },
    TotalObservedPeriod: {
      type: DataTypes.DECIMAL(10, 4),
    },
    SecurityControlsCost: {
      type: DataTypes.DECIMAL(10, 4),
    },
    EconomicCapital: {
      type: DataTypes.DECIMAL(10, 4),
    },
    AssetDownTime: {
      type: DataTypes.DECIMAL(10, 4),
    },
    ThreatProtectionLevel: {
      type: DataTypes.DECIMAL(10, 4),
    },
    ProbabilityOfThreatIncident: {
      type: DataTypes.DECIMAL(10, 4),
    },
    AssetCriticality: {
      type: DataTypes.DECIMAL(10, 4),
    },
    AssetWeight: {
      type: DataTypes.DECIMAL(10, 4),
    },
    RPO: {
      type: DataTypes.DECIMAL(10, 4),
    },
    RTO: {
      type: DataTypes.DECIMAL(10, 4),
    },
    ImpactPerHour: {
      type: DataTypes.DECIMAL(10, 4),
    },
    InfrastructureTechnologyCost: {
      type: DataTypes.DECIMAL(10, 4),
    },
    EmployeeCost: {
      type: DataTypes.DECIMAL(10, 4),
    },
    NetRevenue: {
      type: DataTypes.DECIMAL(10, 4),
    },
    OperatingExpense: {
      type: DataTypes.DECIMAL(10, 4),
    },
    NetProfit: {
      type: DataTypes.DECIMAL(10, 4),
    },
    CrownJewels: {
      type: DataTypes.DECIMAL(10, 4),
    },
    OtherCost: {
      type: DataTypes.DECIMAL(10, 4),
    },
    RiskAppetite: {
      type: DataTypes.DECIMAL(10, 4),
    },
    ImuSguMapping: {
      type: DataTypes.STRING(255),
    },
    ReputationalLoss: {
      type: DataTypes.DECIMAL(10, 4),
    },
    LossOfClientTrust: {
      type: DataTypes.DECIMAL(10, 4),
    },
    LegalClaims: {
      type: DataTypes.DECIMAL(10, 4),
    },
    LossOfCurrentAndFutureBusiness: {
      type: DataTypes.DECIMAL(10, 4),
    },
    RegulatoryPenalties: {
      type: DataTypes.DECIMAL(10, 4),
    },
    BusinessInterruption: {
      type: DataTypes.DECIMAL(10, 4),
    },
    IncidentResponseRecoveryCost: {
      type: DataTypes.DECIMAL(10, 4),
    },
    LossOfIpOrProprietaryData: {
      type: DataTypes.DECIMAL(10, 4),
    },
    IdentityTheftOrFraud: {
      type: DataTypes.DECIMAL(10, 4),
    },
    CompromiseAtOwnEmployee: {
      type: DataTypes.DECIMAL(10, 4),
    },
    CompromiseAtCustomer: {
      type: DataTypes.DECIMAL(10, 4),
    },
    OperationalRecoveryResponse: {
      type: DataTypes.DECIMAL(10, 4),
    },
    CpmScore: {
      type: DataTypes.DECIMAL(10, 4),
    },
    Qrs: {
      type: DataTypes.DECIMAL(10, 4),
    },
    ThreatWeight: {
      type: DataTypes.DECIMAL(10, 4),
    },
    ImpactScore: {
      type: DataTypes.DECIMAL(10, 4),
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
    tableName: tableAlias.crqMaster,
    schema: "",
    timestamps: false,
  }
);

module.exports = crqMaster;