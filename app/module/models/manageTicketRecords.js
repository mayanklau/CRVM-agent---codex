const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const ManageTicketRecords = mysql.define(
    tableAlias.manageTicketRecords,
    {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        ManageEngineId: {
            type: DataTypes.STRING,
            allowNull: true,
            unique: true,
        },
        RequestType: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Subject: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Description: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Status: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Mode: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Level: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Impact: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        ImpactDetails: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Urgency: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Priority: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Requester: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Site: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Group: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        TechnicianName: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Technician: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Category: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Resolution: {
            type: DataTypes.STRING,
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
        }
    },
    {
        tableName: tableAlias.manageTicketRecords,
        schema: '',
        timestamps: false,
    }
);

module.exports = ManageTicketRecords;
