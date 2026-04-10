const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const WorkflowTechnician = mysql.define(
    tableAlias.workflowTechnician,
    {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        Name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        EmailId: {
            type: DataTypes.STRING,
            allowNull: true,
            unique: true,
        },
        DeptId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: tableAlias.workflowDepartment,
                key: 'Id',
            },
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
        tableName: tableAlias.workflowTechnician,
        schema: '',
        timestamps: false,
    }
);

module.exports = WorkflowTechnician;
