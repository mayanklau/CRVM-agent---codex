const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const VDAtlasTechniqueDataMitre = mysql.define(
    tableAlias.atlasTechniqueDataMitre,
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        techniqueID: {
            type: DataTypes.STRING(15),
            allowNull: false,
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
        tacticName: {
            type: DataTypes.STRING(150),
            allowNull: true,
        }
    },
    {
        tableName: tableAlias.atlasTechniqueDataMitre,
        schema: '',
        timestamps: false,
    }
);

module.exports = VDAtlasTechniqueDataMitre;
