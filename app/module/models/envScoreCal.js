const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const EnvScoreCal = mysql.define(
    tableAlias.envScoreCal, 
    {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        AssetFkId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: tableAlias.assetMaster, 
                key: 'Id',
            },
        },
        AssetWeight: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        AssetCIA: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        AssetReachability: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        AssetCriticality: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        AssetCompensatoryControl: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        ThreatScore: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        ProbabilityScore: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Sum: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Score: {
            type: DataTypes.STRING,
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
        tableName: tableAlias.envScoreCal,
        schema: '',
        timestamps: false,
    }
);

module.exports = EnvScoreCal;
