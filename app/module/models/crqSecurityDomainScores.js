const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");
 
const crqSecurityDomainScores = mysql.define(
    tableAlias.crqSecurityDomainScore,
    {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        SecurityDomain: {
            type: DataTypes.STRING(500),
            allowNull: true,
        },
        Score: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        Weight: {
            type: DataTypes.DECIMAL(5,2),
            allowNull: true,
        },
        WeightedScore: {
            type: DataTypes.DECIMAL(10,2),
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
        tableName: tableAlias.crqSecurityDomainScore,
        schema: "",
        timestamps: false,
    }
);
 
module.exports = crqSecurityDomainScores;