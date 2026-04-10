const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");
const rbacRoles = require('./rbacRoles');

const user = mysql.define(
  tableAlias.user, 
  {
    Id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    FirstName: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    LastName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    EmailId: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },
    Password: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    RoleId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: tableAlias.userRolesMaster,
        key: "Id",
      },
    },
    RoleExpirationDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    UserExpirationDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    IsFirstLogin: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: 1,
    },
    IsFirstPwdChange: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: 1,
    },
    LastLoginDate: {
      type: DataTypes.DATE,
      allowNull: true,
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
    IsPending: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: 0,
    },
    IsApproved: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: 0,
    },
    IsRejected: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: 0,
    },
  },
  {
    tableName: tableAlias.user,
    schema: "",
    timestamps: false,
  }
);

user.belongsTo(rbacRoles, { foreignKey: 'RoleId', targetKey: 'Id' });
rbacRoles.hasMany(user, { foreignKey: 'RoleId', sourceKey: 'Id' });


module.exports = user;


