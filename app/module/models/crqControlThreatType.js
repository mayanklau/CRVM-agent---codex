const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const crqControlThreat = mysql.define(
    tableAlias.crqControlThreat, 
    {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        ControlThreatId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: tableAlias.crqControlThreat,
                key: "Id",
            },
        },
        ControlName: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        FinalScore: {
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
        tableName: tableAlias.crqControlThreat,
        schema: "",
        timestamps: false,
    }
);

module.exports = crqControlThreat;
