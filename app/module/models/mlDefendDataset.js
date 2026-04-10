const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const mlDefendDataset = mysql.define(
  tableAlias.mlDefendDataset,
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    defendTechniqueName: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    defendTacticName: {
      type: DataTypes.STRING(15),
      allowNull: true,
    },
    defendParentTechniqueName: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    defendArtifactName: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    defendArtifactRelationship: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    attackTechniqueName: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    attackParentTechniqueName: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    attackTacticName: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
    attackTechniqueID: {
      type: DataTypes.STRING(25),
      allowNull: true,
    },
    attackTacticID: {
      type: DataTypes.STRING(25),
      allowNull: true,
    },
    attackArtifactName: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    attackArtifactRelationship: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
  },
  {
    tableName: tableAlias.mlDefendDataset,
    schema: "",
    timestamps: false,
  }
);

module.exports = mlDefendDataset;
