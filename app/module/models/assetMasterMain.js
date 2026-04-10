const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const assetMasterMain = mysql.define(
  tableAlias.assetMasterMain, // Use the alias defined in your tableAlias file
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
    },
    IpAddress: {
      type: DataTypes.STRING(45),
      allowNull: true,
    },
    SerialNumber: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    MacAddress: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    HostName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    ZoneId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: tableAlias.zoneMaster,
        key: "Id",
      }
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
    tableName: tableAlias.assetMasterMain,
    schema: "",
    timestamps: false,
  }
);

module.exports = assetMasterMain;
