const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const WorkflowAssetDetails = mysql.define(
  tableAlias.workflowAssetDetails,
  {
    Id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    TicketId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: tableAlias.workflowTicketDetails,
        key: "Id",
      },
    },
    vulnerability: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    CpmAssetId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: tableAlias.assetMaster,
        key: "CpmAssetId",
      },
    },
    CytwinScore: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    CVE: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    EnvScore: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    VulDiscoveryScore: {
      type: DataTypes.INTEGER,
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
    ScannerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: tableAlias.workflowAssetDetails,
    schema: "",
    timestamps: false,
  }
);

module.exports = WorkflowAssetDetails;
