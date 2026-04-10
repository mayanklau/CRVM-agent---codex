const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const QtrDetails = mysql.define(
    tableAlias.qtrDetails,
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
            references: {
                model: tableAlias.zoneMaster, 
                key: 'Id',
            },
        },
        ScannerId: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        PreviousCritical: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        PreviousHigh: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        PreviousMedium: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        PreviousLow: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        LastCritical: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        LastHigh: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        LastMedium: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        LastLow: {
            type: DataTypes.INTEGER,
            allowNull: false,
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
        tableName: tableAlias.qtrDetails,
        schema: '',
        timestamps: false,
    },
);

module.exports = QtrDetails;
