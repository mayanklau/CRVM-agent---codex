const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");
 
const AssetDiscovery = mysql.define(
    tableAlias.assetDiscovery,
    {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        SwitchIp: {
            type: DataTypes.STRING(200),
            allowNull: true,
        },
        ConnectedDeviceIp: {
            type: DataTypes.STRING(200),
            allowNull: true,
        },
        Mac: {
            type: DataTypes.STRING(200),
            allowNull: true,
        },
        Hostname: {
            type: DataTypes.STRING(150),
            allowNull: true,
        },
        Vendor: {
            type: DataTypes.STRING(150),
            allowNull: true,
        },
        Category: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        DeviceHint: {
            type: DataTypes.STRING(200),
            allowNull: true,
        },
        Location: {
            type: DataTypes.STRING(200),
            allowNull: true,
        },
        IsActive: {
            type: DataTypes.SMALLINT,
            allowNull: true,
            defaultValue: 1,
        },
        CreatedDate: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        },
        UpdatedDate: {
            type: DataTypes.DATE,
            allowNull: true,
        },
    },
    {
        tableName: tableAlias.assetDiscovery,
        schema: '',
        timestamps: false,
    },
);
 
module.exports = AssetDiscovery;