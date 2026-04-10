const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const WorkflowDepartment = mysql.define(
    tableAlias.workflowDepartment,
    {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        DepartmentName: {
            type: DataTypes.STRING,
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
        }
    },
    {
        tableName: tableAlias.workflowDepartment,
        schema: '',
        timestamps: false,
    }
);

module.exports = WorkflowDepartment;
