const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const sessionInfo = mysql.define(
    tableAlias.sessionInfo,
    {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        UserId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: tableAlias.user,
                key: "Id",
            },
        },
        Token: {
            type: DataTypes.STRING(1024),
            allowNull: true,
        },
        UserAgent: {
            type: DataTypes.STRING(1024),
            allowNull: true,
        },
        ClientIp: {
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
        },
    },
    {
        tableName: tableAlias.sessionInfo,
        schema: "",
        timestamps: false,
    }
);

module.exports = sessionInfo;