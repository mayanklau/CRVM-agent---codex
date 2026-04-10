const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const VDDefendTechniqueTacticDataMitre = mysql.define(
    tableAlias.defendTechniqueTactic,
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        techniqueID: {
            type: DataTypes.STRING(25),
            allowNull: true,
        },
        tacticName: {
            type: DataTypes.STRING(15),
            allowNull: true,
        },
        techniqueName: {
            type: DataTypes.STRING(200),
            allowNull: true,
        },
        techniqueDefinition: {
            type: DataTypes.TEXT('medium'),
            allowNull: true,
        },
        parentTechniqueID: {
            type: DataTypes.STRING(25),
            allowNull: true,
        }
    },
    {
        tableName: tableAlias.defendTechniqueTactic,
        schema: '',
        timestamps: false,
    }
);

module.exports = VDDefendTechniqueTacticDataMitre;
