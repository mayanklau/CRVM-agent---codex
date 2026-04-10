const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const ManageTicketEmailNotifyRecords = mysql.define(
    tableAlias.manageTicketEmailNotifyRecords,
    {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        ManageTicketId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: tableAlias.manageTicketRecords,
                key: 'Id'
            }
        },
        EmailId: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        ManageEngineId: {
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
        tableName: tableAlias.manageTicketEmailNotifyRecords,
        schema: '',
        timestamps: false,
    }
);

module.exports = ManageTicketEmailNotifyRecords;
