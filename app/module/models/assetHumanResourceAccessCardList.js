const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const assetHumanResourceAccessCardList = mysql.define(
  tableAlias.assetHumanResourceAccessCardList,
  {
    Id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    CardDetails: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true, // Enforces unique CardDetails
    },
    IsActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: 1,
    },
    IsAssigned: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: 0, // By default, card is not assigned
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
    tableName: tableAlias.assetHumanResourceAccessCardList,
    schema: "",
    timestamps: false,
  }
);

module.exports = assetHumanResourceAccessCardList;
