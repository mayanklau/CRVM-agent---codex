const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const VDAttackTacticDataMitre = mysql.define(
    tableAlias.attackTaticDataMitre,
    {
        tacticID: {
            type: DataTypes.STRING(15),
            allowNull: false,
            primaryKey: true,
        },
        tacticName: {
            type: DataTypes.STRING(150),
            allowNull: true,
        },
        description: {
            type: DataTypes.TEXT, // Using TEXT for mediumtext
            allowNull: true,
        },
        refURL: {
            type: DataTypes.TEXT, // Using TEXT for mediumtext
            allowNull: true,
        },
        domain: {
            type: DataTypes.STRING(30),
            allowNull: true,
        },
        version: {
            type: DataTypes.STRING(4),
            allowNull: true,
        }
    },
    {
        tableName: tableAlias.attackTaticDataM,
        schema: '',
        timestamps: false,
    }
);

module.exports = VDAttackTacticDataMitre;
