const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const managerDetails = mysql.define(
  tableAlias.managerDetails,
  {
    Id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    EmpId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: tableAlias.assetHumanResource,
        key: "Id",
      },
    },
    ManagerEmailId: {
      type: DataTypes.STRING(255),
      allowNull: false,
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
    tableName: tableAlias.managerDetails,
    schema: "",
    timestamps: false,
  }
);

module.exports = managerDetails;
