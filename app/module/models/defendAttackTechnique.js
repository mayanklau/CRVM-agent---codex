const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const VDDefendAttackTechniqueMappingDataMitre = mysql.define(
    tableAlias.defendAttackTechnique, 
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        attackTechniqueID: {
            type: DataTypes.STRING(15),
            allowNull: true,
        },
        defendTechniqueID: {
            type: DataTypes.STRING(25),
            allowNull: true,
        },
        topLevelDefendTechniqueName: {
            type: DataTypes.STRING(200),
            allowNull: true,
        }
    },
    {
        tableName: tableAlias.defendAttackTechnique,
        schema: '',
        timestamps: false,
    }
);

module.exports = VDDefendAttackTechniqueMappingDataMitre;
