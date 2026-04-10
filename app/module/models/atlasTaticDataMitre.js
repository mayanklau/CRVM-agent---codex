const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const VDAtlasTacticDataMitre = mysql.define(
    tableAlias.atlasTaticDataMitre, // Assuming the alias is set up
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
            type: DataTypes.TEXT('medium'),
            allowNull: true,
        },
        refURL: {
            type: DataTypes.TEXT('medium'),
            allowNull: true,
        }
    },
    {
        tableName: tableAlias.atlasTaticDataMitre,
        schema: '',
        timestamps: false,
    }
);

module.exports = VDAtlasTacticDataMitre;
