const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const crqAssetType = mysql.define(
    tableAlias.crqAssetType, // Table alias from config
    {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        AssetCriticalityId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: tableAlias.crqAssetCriticality, 
                key: "Id",
            },
        },
        AssetType: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        BusinessImpactLevel: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        Justification: {
            type: DataTypes.STRING(500),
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
        tableName: tableAlias.crqAssetType,
        schema: "",
        timestamps: false,
    }
);


module.exports = crqAssetType;
