const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const riskAcceptanceUploadRecord = mysql.define(
  tableAlias.riskAcceptanceUpload,
  {
    Id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    UserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: tableAlias.user,
        key: "Id",
      },
    },
    CpmAssetId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: tableAlias.assetMaster,
        key: "CpmAssetId",
      },
    },
    ScannerId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: tableAlias.scannerMaster,
        key: "Id",
      },
    },
    VulnerabilityTitle: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    StartDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    ExpiryDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    Reason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    Filename: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    IsConsidered: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: 0,
    },
    IsApproved: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: 0,
    },
    IsRejected: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: 0,
    },
    Feedback: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    Status: {
      type: DataTypes.STRING(255),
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
    tableName: tableAlias.riskAcceptanceUpload,
    schema: "",
    timestamps: false,
  }
);

module.exports = riskAcceptanceUploadRecord;
