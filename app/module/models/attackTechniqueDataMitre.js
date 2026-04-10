const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const VDAttackTechniqueDataMitre = mysql.define(
    tableAlias.attackTechniqueDataMitre, 
    {
        techniqueID: {
            type: DataTypes.STRING(15),
            allowNull: false,
            primaryKey: true,
        },
        techniqueName: {
            type: DataTypes.STRING(150),
            allowNull: true,
        },
        description: {
            type: DataTypes.TEXT('medium'),
            allowNull: true,
        },
        refURL: {
            type: DataTypes.TEXT('medium'),
            allowNull: true,
        },
        domain: {
            type: DataTypes.STRING(30),
            allowNull: true,
        },
        version: {
            type: DataTypes.STRING(4),
            allowNull: true,
        },
        detectionMethod: {
            type: DataTypes.TEXT('medium'),
            allowNull: true,
        },
        associatedPlatforms: {
            type: DataTypes.TEXT('medium'),
            allowNull: true,
        },
        isSubTechnique: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
        },
        parentTechniqueId: {
            type: DataTypes.STRING(15),
            allowNull: true,
        }
    },
    {
        tableName: tableAlias.attackTechniqueDataMitre,
        schema: '',
        timestamps: false,
    }
);

module.exports = VDAttackTechniqueDataMitre;
