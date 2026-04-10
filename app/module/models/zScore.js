const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const zScore = mysql.define(
    tableAlias.zScore,
    {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        ZIndex: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        Value: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        IsActive: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        CreatedDate: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        UpdatedDate: {
            type: DataTypes.DATE,
            allowNull: true,
        },
    },
    
  {
    tableName: tableAlias.zScore,
    schema: "",
    timestamps: false,
  }
);

module.exports = zScore;