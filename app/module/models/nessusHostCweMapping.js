const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const nessusHostCweMapping = mysql.define(
  tableAlias.nessusHostCweMapping,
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
      allowNull: false,
    },
    CWE: {
      type: DataTypes.STRING(255),
      allowNull: false,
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
    tableName: tableAlias.nessusHostCweMapping,
    schema: "",
    timestamps: false,
  }
);

module.exports = nessusHostCweMapping;