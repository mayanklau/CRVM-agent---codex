const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const generateNewScanRefId = mysql.define(
  tableAlias.generateNewScanRefId,
  {
    Id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    ScannerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: tableAlias.scannerMaster,
        key: "Id",
      },
    },
    ZoneId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: tableAlias.zoneMaster,
        key: "Id",
      },
    },
    Description: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    EmailId: {
      type: DataTypes.STRING(255),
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
  },
  {
    tableName: tableAlias.generateNewScanRefId,
    schema: "",
    timestamps: false,
  }
);

module.exports = generateNewScanRefId;
