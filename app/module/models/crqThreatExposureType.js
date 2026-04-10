const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const crqThreatExposure = mysql.define(
    tableAlias.crqThreatExposure, 
    {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        ThreatExposureId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: tableAlias.crqThreatExposure,
                key: "Id",
            },
        },
        AttackType: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        RiskScore: {
            type: DataTypes.DECIMAL(3,1),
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
        tableName: tableAlias.crqThreatExposure,
        schema: "",
        timestamps: false,
    }
);

module.exports = crqThreatExposure;
