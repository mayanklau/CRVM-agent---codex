const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const ImpactCiaScores = mysql.define(
    tableAlias.impactCiaScores,
    {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        AssetFkId: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: tableAlias.assetMaster, 
                key: 'Id',
            },
        },
        HardwareCIAScore: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        SoftwareCIAScore: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        DataCIAScore: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        DatabaseCIAScore: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        ApiCIAScore: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        HRCIAScore: {
            type: DataTypes.STRING,
            allowNull: true,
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
        }
    },
    {
        tableName: tableAlias.impactCiaScores,
        schema: '',
        timestamps: false,
    }
);

module.exports = ImpactCiaScores;
