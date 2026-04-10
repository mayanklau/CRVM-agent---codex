const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const crqAssetWeight = mysql.define(
    tableAlias.crqAssetWeight, 
    {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        AssetWeightId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: tableAlias.crqAssetWeight,
                key: "Id",
            },
        },
        AssetType: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        SeverityImpactLevel: {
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
        tableName: tableAlias.crqAssetWeight,
        schema: "",
        timestamps: false,
    }
);

module.exports = crqAssetWeight;
