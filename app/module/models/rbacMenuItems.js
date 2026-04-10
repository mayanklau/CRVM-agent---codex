const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const rbacMenuItems = mysql.define(
  tableAlias.rbacMenuItems,
  {
    Id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    MenuName: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    MenuUrl: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    ParentId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: tableAlias.rbacMenuItems,
        key: "Id",
      },
    },
    OnSidebar: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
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
    IsActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: 1,
    },
  },
  {
    tableName: tableAlias.rbacMenuItems,
    schema: "",
    timestamps: false,
  }
);

module.exports = rbacMenuItems;
