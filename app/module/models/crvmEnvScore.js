const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require('../../core/mysql-db');
const tableAlias = require('../../config/tableAlias');
const { Schema } = require('mongoose');

const CrvmEnvScore = mysql.define(
  tableAlias.crvmEnvScore,
  {
    Id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    CpmAssetId: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      references: {
        model: tableAlias.assetMasterMain,
        key: 'CpmAssetId',
      },
    },
    EnvScore: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
    },
    AssetCIAScore: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
    },
    DataCIAScore: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
    },
    DatabaseCIAScore: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
    },
    ApiCIAScore: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
    },
    AvgCIAScore: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
    },
    IsActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    CreatedDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    UpdatedDate: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
            onUpdate: DataTypes.NOW,
    },
  },
  {
    tableName: tableAlias.crvmEnvScore,
    timestamps: false,
    Schema: ''
  }
);

module.exports = CrvmEnvScore;
