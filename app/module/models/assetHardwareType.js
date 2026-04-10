const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const assetHardwareType = mysql.define(
  tableAlias.assetHardwareType,
  {
    Id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    Name: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    CategoryId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: tableAlias.assetHardwareCategory,
        key: "Id",
      },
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
    tableName: tableAlias.assetHardwareType,
    schema: "",
    timestamps: false,
  }
);

module.exports = assetHardwareType;
