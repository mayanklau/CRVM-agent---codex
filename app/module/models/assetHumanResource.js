const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const assetHumanResource = mysql.define(
  tableAlias.assetHumanResource,
  {
    Id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    AssetFkId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: tableAlias.assetMaster,
        key: "Id",
      },
    },
    EmployeeId: {
      type: DataTypes.STRING(255),
      allowNull: false,
      // unique: true, // Enforces unique EmployeeId
    },
    FirstName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    LastName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    DomainName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    JobTitle: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    EmailId: {
      type: DataTypes.STRING(255),
      allowNull: true,
      unique: true, // Enforces unique EmailId
    },
    DepartmentId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: tableAlias.departmentTable,
        key: "Id",
      },
    },
    SiteId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: tableAlias.sitesTable,
        key: "Id",
      },
    },
    // EmploymentStatus: {
    //   type: DataTypes.INTEGER,
    //   allowNull: true,
    //   references: {
    //     model: tableAlias.assetEmploymentStatusMaster,
    //     key: "Id",
    //   },
    // },
    // EmployeeBadge: {
    //   type: DataTypes.INTEGER,
    //   allowNull: true,
    //   references: {
    //     model: tableAlias.assetEmployeeBadgeMaster,
    //     key: "Id",
    //   },
    // },
    // AccessCardDetails: {
    //   type: DataTypes.INTEGER,
    //   allowNull: true,
    //   references: {
    //     model: tableAlias.assetHumanResourceAccessCardList,
    //     key: "Id",
    //   },
    // },
    IsTechnician: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: 1,
    },
    IsVipUser: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: 1,
    },
    IsActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: 1,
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
    tableName: tableAlias.assetHumanResource,
    schema: "",
    timestamps: false,
  }
);

module.exports = assetHumanResource;
