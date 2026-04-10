const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const rbacPermissions = mysql.define(
  tableAlias.rbacPermissions,
  {
    Id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    RoleId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: tableAlias.rbacRoles,
          key: "Id",
        },
    },
    MenuId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: tableAlias.rbacMenuItems,
          key: "Id",
        },
    },
    Read: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: 0,
      },
    Write: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: 0,
      },
    Delete: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: 0,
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
    tableName: tableAlias.rbacPermissions,
    schema: "",
    timestamps: false,
  }
);

module.exports = rbacPermissions;
