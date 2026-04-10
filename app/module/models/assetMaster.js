const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const assetMaster = mysql.define(
  tableAlias.assetMaster, // Use the alias defined in your tableAlias file
  {
    Id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    AssetId: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    HostIP: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    ZoneId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: tableAlias.zoneMaster,
        key: "Id",
      },
    },
    CreatedDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW, // Default value is the current timestamp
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
    tableName: tableAlias.assetMaster,
    schema: "",
    timestamps: false,
  }
);

module.exports = assetMaster;
