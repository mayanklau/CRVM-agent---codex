const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");


const VDAttackTechniqueCVEMappingDataMitre = mysql.define(
    tableAlias.attackTechniqueCve,
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        cveID: {
            type: DataTypes.STRING(50),
            allowNull: true,
        },
        mappingType: {
            type: DataTypes.STRING(50),
            allowNull: true,
        },
        techniqueID: {
            type: DataTypes.STRING(15),
            allowNull: true,
        }
    },
    {
        tableName: tableAlias.attackTechniqueCve,
        schema: '',
        timestamps: false,
    }
);

module.exports = VDAttackTechniqueCVEMappingDataMitre;
