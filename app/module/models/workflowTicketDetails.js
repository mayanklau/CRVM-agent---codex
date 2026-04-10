const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const WorkflowTicketDetails = mysql.define(
    tableAlias.workflowTicketDetails,
    {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        Subject: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        Description: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        StatusId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: tableAlias.workflowTicketStatusMaster,
                key: 'Id',
            },
        },
        PreviousAdminStatusId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: tableAlias.workflowTicketStatusMaster,
                key: 'Id',
            },
        },
        DepartmentId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: tableAlias.workflowDepartment,
                key: 'Id',
            },
        },
        Priority: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Remarks: {
            type: DataTypes.JSON,
            allowNull: true,
        },
        TechnicianRemarks: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        AdminRemarks: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        RequesterEmailId: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        TechnicianEmailId: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: tableAlias.workflowTechnician,
                key: 'EmailId',
            },
        },
        RequestType: {
            type: DataTypes.STRING,
            allowNull: true,
            defaultValue: 'Incident',
        },
        Resolution: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Comment: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Evidence: {
            type: DataTypes.BLOB('long'),
            allowNull: true,
        },
        EvidenceType: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        EvidenceName: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        TimetoResolve: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        DueDate: {
            type: DataTypes.DATE,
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
        tableName: tableAlias.workflowTicketDetails,
        schema: '',
        timestamps: false,
    }
);

module.exports = WorkflowTicketDetails;
