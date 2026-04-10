const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const VDAttackTechniqueTacticMappingDataMitre = mysql.define(
    tableAlias.attackTechniqueTacticMapping,
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        techniqueID: {
            type: DataTypes.STRING(15),
            allowNull: true,
        },
        associatedTacticName: {
            type: DataTypes.STRING(150),
            allowNull: true,
        }
    },
    {
        tableName: tableAlias.attackTechniqueTacticMapping,
        schema: '',
        timestamps: false,
    }
);

module.exports = VDAttackTechniqueTacticMappingDataMitre;
