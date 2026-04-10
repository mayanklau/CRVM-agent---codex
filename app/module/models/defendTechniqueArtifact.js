const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const VDDefendTechniqueArtifactsMappingDataMitre = mysql.define(
    tableAlias.defendTechniqueArtifact,
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        defendTechniqueID: {
            type: DataTypes.STRING(25),
            allowNull: true,
        },
        artifactRelationship: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        artifactName: {
            type: DataTypes.STRING(100),
            allowNull: true,
        }
    },
    {
        tableName: tableAlias.VDDefendTechniqueArtifactsMappingDataMitre,
        schema: '',
        timestamps: false,
    }
);

module.exports = VDDefendTechniqueArtifactsMappingDataMitre;
