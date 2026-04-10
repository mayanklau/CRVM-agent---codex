const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const heatmap = mysql.define(
    tableAlias.heatmap, // Use the alias defined in your tableAlias file
    {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        /*UserId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: tableAlias.user,
                key: "Id",
            },
        },*/
        ControlId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: tableAlias.control,
                key: "Id",
            },
        },
        ThreatId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: tableAlias.threat,
                key: "Id",
            },
        },
        Probability: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        Impact: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        Score: {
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
        tableName: tableAlias.heatmap,
        schema: "",
        timestamps: false,
    }
);

module.exports = heatmap;
