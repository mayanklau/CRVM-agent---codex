const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const AutoDiscoverySystemVuls = mysql.define(
    tableAlias.auto_discovery_system_vuls, {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false,
  },
  IpAddress: {
    type: DataTypes.STRING(45),
    allowNull: false,
  },
  CveId: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: true,
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
  }
}, {
  tableName: tableAlias.auto_discovery_system_vuls,
  timestamps: false,
  updatedAt: 'LastUpdated',
  createdAt: 'CreatedAt'
});

module.exports = AutoDiscoverySystemVuls;
