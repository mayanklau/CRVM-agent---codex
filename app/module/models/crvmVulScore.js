const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require('../../core/mysql-db');
const tableAlias = require('../../config/tableAlias');
const { Schema } = require('mongoose');

const CrvmVulScore = mysql.define(
  tableAlias.crvmVulScore,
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
      references: {
        model: tableAlias.assetMasterMain,
        key: 'CpmAssetId',
      },
    },
    VulScore: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
    },
    VulDiscoveryScore: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
    },
    CytwinRiskScore: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
    },
    ScannerId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: tableAlias.scannerMaster,
        key: 'Id',
      },
    },
    ScanRefNumber: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: tableAlias.generateNewScanRefId,
        key: 'Id',
      },
    },
    Name: {
      type: DataTypes.STRING,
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
    tableName: tableAlias.crvmVulScore,
    timestamps: false,
    Schema: ''
  }
);

module.exports = CrvmVulScore;
