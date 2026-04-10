const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const zoneScanner = mysql.define(
    tableAlias.zoneScanner, // Use the alias defined in your tableAlias file
    {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        ZoneId: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        ScannerId: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        CreatedDate: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW, // Default value is the current timestamp
        },
        UpdatedDate: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW, // Default value is the current timestamp
            onUpdate: DataTypes.NOW, // Updates timestamp automatically on record update
        },
        IsActive: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: 1, // Default value for IsActive is true (1)
        },
    },
    {
        tableName: tableAlias.zoneScanner, // The actual table name is zone_scanner
        schema: "", // No specific schema mentioned
        timestamps: false, // Custom timestamps, so we disable Sequelize's automatic timestamps
    }
);

module.exports = zoneScanner;
