const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const assetDiscoveryDataPcapTimestamp = mysql.define(
  tableAlias.assetDiscoveryDataPcapTimestamp,
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    sourceIP: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    destinationIP: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    protocol: {
      type: DataTypes.STRING(300),
      allowNull: true,
    },
    sourcePort: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    destinationPort: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    assetName: {
      type: DataTypes.STRING(300),
      allowNull: true,
    },
    timeStamp: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: tableAlias.assetDiscoveryDataPcapTimestamp,
    schema: "",
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ["sourceIP", "destinationIP"],
      },
    ],
  }
);

module.exports = assetDiscoveryDataPcapTimestamp;
