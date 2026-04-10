const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const VDCVENvdReferences = mysql.define(
  tableAlias.vdCveReferences,
  {
    Id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true
    },
    MasterId: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    Reference: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    Tag: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    Source: {
      type: DataTypes.STRING(150),
      allowNull: true
    },
    CreatedDate: {
      type: DataTypes.DATE,
      allowNull: true
    },
    UpdatedDate: {
      type: DataTypes.DATE,
      allowNull: true
    }
  },
  {
    tableName: tableAlias.vdCveReferences,
    schema: "",
    timestamps: false
  }
);

module.exports = VDCVENvdReferences;
