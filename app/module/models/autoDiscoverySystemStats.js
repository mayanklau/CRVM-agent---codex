const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const AutoDiscoverySystemStats = mysql.define(
    tableAlias.auto_discovery_system_stats,
    {
  Id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  IpAddress: {
    type: DataTypes.STRING(45),
    unique: true,
    allowNull: false,
  },
  UptimeHours: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
  },
  LastBoot: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  MacAddress: {
    type: DataTypes.STRING(17),
    allowNull: true,
  },
  Vendor: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  OsMatch: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  IsActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  CreatedAt: {
    type: DataTypes.DATE,
    defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
  },
  LastUpdated: {
    type: DataTypes.DATE,
    defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
  },
}, {
  tableName: tableAlias.auto_discovery_system_stats,
  timestamps: false,
  updatedAt: 'LastUpdated',
  createdAt: 'CreatedAt'
});

module.exports = AutoDiscoverySystemStats;
