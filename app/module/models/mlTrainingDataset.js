const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const mlTrainingDataset = mysql.define(
  tableAlias.mlTrainingDataset,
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
    defendTechniqueName: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    defendTacticName: {
      type: DataTypes.STRING(15),
      allowNull: true,
    },
    attackTechniqueID: {
      type: DataTypes.STRING(25),
      allowNull: true,
    },
    attackTechniqueName: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    attackTacticName: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
    artifactRelationship: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    artifactName: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    attackTechniqueDescription: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    defendTechniqueDescription: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: tableAlias.mlTrainingDataset,
    schema: "",
    timestamps: false,
  }
);

module.exports = mlTrainingDataset;
