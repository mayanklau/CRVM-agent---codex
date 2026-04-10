const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const patchDetails = mysql.define(
  tableAlias.patchDetails,
  {
    Id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    CveId: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    PkgName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    PkgVersion: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
  },
  {
    tableName: tableAlias.patchDetails,
    schema: "",
    timestamps: false,
  }
);

module.exports = patchDetails;
