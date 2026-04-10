const { DataTypes } = require('sequelize');
const mysql = require("../../core/mysql-db");
const tableAlias = require('../../config/tableAlias');

const LicenseInfo = mysql.define(
    tableAlias.licenseInfo,
    {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        ProductId: {
            type: DataTypes.INTEGER,
            allowNull: false,

        }, LicenseInformation: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        LicenseVersion: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        LicenseStatus: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        LicenseNumber: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },

        LicenseExpiryDate: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        IsActive: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true
        },
        CreatedDate: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: new Date()
        },
        UpdatedDate: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: new Date()
        }
    },
    {
        tableName: tableAlias.licenseInfo,
        timestamps: false,
    },
);

module.exports = LicenseInfo;
