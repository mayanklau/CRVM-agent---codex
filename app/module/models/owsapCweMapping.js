const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const OwaspCweMapping = mysql.define(
    tableAlias.owaspCweMapping,
    {
        Id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true,
        },
        OWASPTopLevelName: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        OWASPTopLevelCWEId: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        CWE: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        Score: {
            type: DataTypes.DECIMAL(10, 0),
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
            type: DataTypes.TINYINT(1),
            allowNull: true,
            defaultValue: 1,
        }
    },
    {
        tableName: tableAlias.owsapCweMapping,
        schema: '',
        timestamps: false,
    }
);

module.exports = OwaspCweMapping;
