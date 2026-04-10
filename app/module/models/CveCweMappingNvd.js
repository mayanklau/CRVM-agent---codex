const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const CveCweMappingNvd = mysql.define(
  tableAlias.CveCweMappingNvd,
  {
    Id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    CveId: {
      type: DataTypes.STRING(45),
      allowNull: true,
    },
    CweId: {
      type: DataTypes.STRING(45),
      allowNull: true,
    },
  },
  {
    tableName: tableAlias.CveCweMappingNvd,
    schema: "",
    timestamps: false,
  }
);

module.exports = CveCweMappingNvd;
