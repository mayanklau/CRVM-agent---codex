const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const assetCrq = mysql.define(
    tableAlias.assetCrq,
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
            refrences: {
                model: tableAlias.assetMaster,
                key: "Id",
            },
        },
        LossMaginitude: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        EventOfOccurance: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        CreatedDate: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        UpdatedDate: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        IsActive: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        ExpectedLossSI: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        CostOfSI: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        OccValue1: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        OccValue2: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        ReductionInLossesMLSI: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        AssetExpectedLoss: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        TotalAssets: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        CapitalCostInPercent: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        PotentialLosses: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        InitialInvestment: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        TimePeriodInYears: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        DiscountInPercent: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        ExpectedLossReduction_FirstYear: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        ExpectedLossReduction_SecondYear: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        ExpectedLossReduction_ThirdYear: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        CostSavings_FirstYear: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        CostSavings_SecondYear: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        CostSavings_ThirdYear: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        ReturnOnEquity_FirstYear: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        ReturnOnEquity_SecondYear: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        ReturnOnEquity_ThirdYear: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        ReturnOnSecurityInvestment: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        InitialRiskLevel: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        ExpectedReturn: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        RiskValue: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        ChangeInExpectedLoss: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        AverageTotalAssetValue: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
    },
    
  {
    tableName: tableAlias.assetCrq,
    schema: "",
    timestamps: false,
  }
);

module.exports = assetCrq;