const Sequelize = require('sequelize');
const { DataTypes } = Sequelize;
const mysql = require("../../core/mysql-db");
const tableAlias = require("../../config/tableAlias");

const VDCVEDataNVD = mysql.define(
    tableAlias.cveDataNvd,
    {
        Id: {
                    type: DataTypes.INTEGER,
                    autoIncrement: true,
                    allowNull: false,
                    primaryKey: true,
                },
        CveId: {
            type: DataTypes.STRING(50),
            allowNull: false,
            primaryKey: true,
        },
        Description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        VulnStatus: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        CvssV2BaseScore: {
            type: DataTypes.FLOAT,
            allowNull: true,
        },
        CvssV2ExploitabilityScore: {
            type: DataTypes.FLOAT,
            allowNull: true,
        },
        CvssV2ImpactScore: {
            type: DataTypes.FLOAT,
            allowNull: true,
        },
        CvssV2BaseSeverity: {
            type: DataTypes.STRING(20),
            allowNull: true,
        },
        CvssV2VectorString: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        CvssV2AccessVector: {
            type: DataTypes.STRING(40),
            allowNull: true,
        },
        CvssV2AccessComplexity: {
            type: DataTypes.STRING(20),
            allowNull: true,
        },
        CvssV3BaseScore: {
            type: DataTypes.FLOAT,
            allowNull: true,
        },
        CvssV3ExploitabilityScore: {
            type: DataTypes.FLOAT,
            allowNull: true,
        },
        CvssV3ImpactScore: {
            type: DataTypes.FLOAT,
            allowNull: true,
        },
        CvssV3BaseSeverity: {
            type: DataTypes.STRING(20),
            allowNull: true,
        },
        CvssV3VectorString: {
            type: DataTypes.STRING(150),
            allowNull: true,
        },
        CvssV3AttackVector: {
            type: DataTypes.STRING(40),
            allowNull: true,
        },
        CvssV3AttackComplexity: {
            type: DataTypes.STRING(20),
            allowNull: true,
        },
        CvssV3PrivilegesRequired: {
            type: DataTypes.STRING(50),
            allowNull: true,
        },
        CvssV3UserInteraction: {
            type: DataTypes.STRING(50),
            allowNull: true,
        },
        CvssV3Scope: {
            type: DataTypes.STRING(50),
            allowNull: true,
        },
        CWEValues: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        CisaRequiredAction: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
    },
    {
        tableName: tableAlias.cveDataNvd,
        schema: '',
        timestamps: false,
    }
);

module.exports = VDCVEDataNVD;
