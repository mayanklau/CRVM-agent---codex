const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const CrqFormula = mysql.define(
    tableAlias.crqFormula, 
    {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        AssetFkId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: tableAlias.assetMaster, 
                key: 'Id',
            },
        },
        Occurence_Result: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Rosi: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Rarosi: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        RosiAgainstInitialInvestment: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        RosiAgainstExpectedLoss: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Raroc: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        CyRaroc: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        Cdf: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        NpvYear1: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        NpvYear2: {
            type: DataTypes.STRING,
            allowNull: true, 
        },
        NpvYear3: {
            type: DataTypes.STRING,
            allowNull: true, 
        },
        TotalNpv: {
            type: DataTypes.STRING,
            allowNull: true, 
        },
        FinancialBenefits: {
            type: DataTypes.STRING,
            allowNull: true, 
        },
        Cpre: {
            type: DataTypes.STRING,
            allowNull: true, 
        },
        Scoi: {
            type: DataTypes.STRING,
            allowNull: true, 
        },
        Ccsr: {
            type: DataTypes.STRING,
            allowNull: true, 
        },
        CyVar: {
            type: DataTypes.STRING,
            allowNull: true, 
        },
        ZValue: {
            type: DataTypes.STRING,
            allowNull: true, 
        },
        ZScore: {
            type: DataTypes.STRING,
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
        },
        IsActive: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: 1,
        },
    },
    {
        tableName: tableAlias.crqFormula,
        schema: '',
        timestamps: false,
    }
);

module.exports = CrqFormula;
