const sequelize = require("sequelize")
const {DataTypes} = sequelize
const mysql = require("../../core/mysql-db")
const tableAlias = require("../../config/tableAlias")

const crqCategory = mysql.define(
    tableAlias.crqCategory,
    {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true
        },
        Name:{
            type: DataTypes.STRING,
            allowNull: false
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
            tableName: tableAlias.crqCategory,
            schema: "",
            timestamps: false
        }
  
);
module.exports = crqCategory;
