const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require('../../core/mysql-db');
const tableAlias = require('../../config/tableAlias');
const { Schema } = require('mongoose');

const CrvmAssetScore = mysql.define(
     tableAlias.crvmAssetScore,
    {
      Id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      CpmAssetId: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      VulScore: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0,
      },
      VulDiscoveryScore: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0,
      },
      CytwinRiskScore: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0,
      },
      ScannerId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      ScanRefNumber: {
        type: DataTypes.BIGINT,
        allowNull: false,
      },
      CreatedDate: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      UpdatedDate: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      tableName: tableAlias.crvmAssetScore,
      timestamps: false,
      indexes: [
        {
          unique: true,
          fields: ["CpmAssetId", "ScannerId", "ScanRefNumber"],
        },
        {
          fields: ["ScannerId", "ScanRefNumber"],
        },
      ],
    }
  );

module.exports = CrvmAssetScore
