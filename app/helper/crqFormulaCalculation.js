const { QueryTypes } = require("sequelize");
const constant = require("../config/constant");
const sequelize = require("../core/mysql-db");
const crqFormula = require("../module/models/crqFormula");
const tableAlias = require("../config/tableAlias");
const { Console } = require("winston/lib/winston/transports");

const assetCrq = tableAlias.assetCrq;
const assetMaster = tableAlias.assetMaster;
const zScore = tableAlias.zScore;
const assetHardware = tableAlias.assetHardware;
const scannerResult = tableAlias.scannerResult;
const crqAssetData = tableAlias.crqAssetData;

function factorial(n) {
    if (n < 0) return "Invalid Event Occurrence";
    if (n === 0 || n === 1) return 1;

    let facto = 1;
    for (let i = 1; i <= n; i++) {
        facto *= i;
    }
    return facto;
}

exports.AssetCrqOccurenceResult = async (zoneId) => {
    let whereCondition = `WHERE am.ZoneId=${zoneId}`;

    let query = `
        SELECT DISTINCT am.Id AS AssetFkId , am.HostIp, ac.EventOfOccurance, (ac.OccValue1 + ac.OccValue2) AS Occurence_Result
        FROM ${assetMaster} am
        INNER JOIN ${assetCrq} ac ON ac.AssetFkId = am.Id
        ${whereCondition};
    `;
    const assets = await sequelize.query(query, {
        type: QueryTypes.SELECT,
    });

    if (assets && assets.length > 0) {
        for (const asset of assets) {
            const { AssetFkId, EventOfOccurance, Occurence_Result } = asset;
            const occuranceResult = parseFloat(Occurence_Result) || 0;

            const occurrenceCount = Math.round(occuranceResult);

            let obj = await crqFormula.findOne({ where: { AssetFkId } });
            if (!obj) {
                await crqFormula.create({
                    AssetFkId,
                    Occurence_Result: occuranceResult,
                    // OccurrenceCount: occurrenceCount,
                });
            } else {
                await crqFormula.update(
                    { Occurence_Result: occuranceResult },
                    { where: { AssetFkId } }
                );
            }
        }
    }
    return true;
};

exports.calculateRosi = async (zoneId) => {
    let whereCondition = `WHERE am.ZoneId=${zoneId}`;
    const query = `
        SELECT DISTINCT(am.Id) AS AssetFkId, ad.ALE_b, ad.ALE_a, ad.SecurityCost
        FROM ${assetMaster} am
        INNER JOIN ${crqAssetData} ad ON ad.AssetFkId = am.Id
        ${whereCondition};`;

    const assets = await sequelize.query(query, {
        type: QueryTypes.SELECT,
    });

    for (const asset of assets) {
        const { AssetFkId, ALE_b, ALE_a, SecurityCost } = asset;

        const aleb = parseFloat(ALE_b) || 0;
        const alea = parseFloat(ALE_a) || 0;
        const securityCost = parseFloat(SecurityCost) || 0;

        let rosiInitial = securityCost !== 0
            ? (((aleb - alea) - securityCost) / securityCost) * 100
            : 0;

        let rosiExpectedLoss = aleb !== 0
            ? (aleb - alea) / aleb
            : 0;

        rosiInitial = Math.round(rosiInitial * 100) / 100;
        rosiExpectedLoss = Math.round(rosiExpectedLoss * 100) / 100;

        let obj = await crqFormula.findOne({ where: { AssetFkId: AssetFkId } });

        if (!obj) {
            await crqFormula.create({
                AssetFkId: AssetFkId,
                RosiAgainstInitialInvestment: rosiInitial,
                RosiAgainstExpectedLoss: rosiExpectedLoss,
            });
        } else {
            await crqFormula.update(
                {
                    RosiAgainstInitialInvestment: rosiInitial,
                    RosiAgainstExpectedLoss: rosiExpectedLoss,
                },
                { where: { AssetFkId: AssetFkId } }
            );
        }
    }
    return true;
};



exports.calculateRaRosi = async (zoneId) => {
    let whereCondition = `WHERE am.ZoneId=${zoneId}`;
    const query = `
        SELECT DISTINCT(am.Id) AS AssetFkId, ad.ALE_b, ad.ALE_a, ad.CapitalSecurity, ad.ActualLossMagnitude, ad.ExpectedLossMagnitude
        FROM ${assetMaster} am
        INNER JOIN ${crqAssetData} ad ON ad.AssetFkId = am.Id
        ${whereCondition};
    `;

    const query1 = `SELECT SUM(SecurityCost) as totalSecurityCost
        FROM ${crqAssetData};`;

    const assets = await sequelize.query(query, { type: QueryTypes.SELECT });
    const totalSecurityCostResult = await sequelize.query(query1, { type: QueryTypes.SELECT });

    const totalSecurityCost = totalSecurityCostResult.length > 0 ? totalSecurityCostResult[0].totalSecurityCost || 0 : 0;
    const totalCost = parseFloat(totalSecurityCost) || 0;
    //console.log("totalCost",totalCost)
    for (const asset of assets) {
        const { AssetFkId, ALE_b, ALE_a, ActualLossMagnitude, ExpectedLossMagnitude } = asset;

        const aleb = parseFloat(ALE_b) || 0;
        //console.log("aleb",aleb)
        const alea = parseFloat(ALE_a) || 0;
        //console.log("alea",alea)
        const actualLossMagnitude = parseFloat(ActualLossMagnitude) || 0;
        const expectedLossMagnitude = parseFloat(ExpectedLossMagnitude) || 0;
        //console.log("actualLossMagnitude",actualLossMagnitude)
        //console.log("expectedLossMagnitude",expectedLossMagnitude)
        let RA = expectedLossMagnitude !== 0
            ? (actualLossMagnitude - expectedLossMagnitude) / expectedLossMagnitude
            : 0;
        let rarosi = totalCost !== 0

            ? (((aleb - alea) * RA) - totalCost) / totalCost
            : 0;

        let obj = await crqFormula.findOne({ where: { AssetFkId } });

        if (!obj) {
            await crqFormula.create({
                AssetFkId,
                Rarosi: rarosi,
            });
        } else {
            await crqFormula.update(
                { Rarosi: rarosi },
                { where: { AssetFkId } }
            );
        }
    }
    return true;
};


exports.calculateRaroc = async (zoneId) => {
    let whereCondition = `WHERE am.ZoneId=${zoneId}`;
    const query = `
        SELECT DISTINCT(am.Id) AS AssetFkId, ad.ALE_b, ad.ALE_a, ad.EconomicCapital
        FROM ${assetMaster} am
        INNER JOIN ${crqAssetData} ad ON ad.AssetFkId = am.Id
        ${whereCondition};
    `;

    const assets = await sequelize.query(query, {
        type: QueryTypes.SELECT,
    });

    for (const asset of assets) {
        const { AssetFkId, ALE_b, ALE_a, EconomicCapital } = asset;

        const aleb = parseFloat(ALE_b) || 0;
        const alea = parseFloat(ALE_a) || 0;
        const economicCapital = parseFloat(EconomicCapital) || 0;

        let rarocResult = economicCapital !== 0
            ? (aleb - alea) / economicCapital
            : 0;

        rarocResult = Math.round(rarocResult * 100) / 100;

        let obj = await crqFormula.findOne({ where: { AssetFkId } });

        if (!obj) {
            await crqFormula.create({
                AssetFkId,
                Raroc: rarocResult,
            });
        } else {
            await crqFormula.update(
                { Raroc: rarocResult },
                { where: { AssetFkId } }
            );
        }
    }
    return true;
};


exports.calculateCyRaroc = async (zoneId) => {
    let whereCondition = `WHERE am.ZoneId=${zoneId}`;
    let query = `
        SELECT DISTINCT(am.Id) AS AssetFkId, ad.ALE_b, ad.ALE_a, ad.CapitalSecurity
        FROM ${assetMaster} am
        INNER JOIN ${crqAssetData} ad ON ad.AssetFkId = am.Id
        ${whereCondition};
    `;

    const assets = await sequelize.query(query, {
        type: QueryTypes.SELECT,
    });

    for (const asset of assets) {
        const { AssetFkId, ALE_b, ALE_a, CapitalSecurity } = asset;

        const aleb = parseFloat(ALE_b) || 0;
        const alea = parseFloat(ALE_a) || 0;
        const capitalSecurity = parseFloat(CapitalSecurity) || 0;

        let cyRarocResult = capitalSecurity !== 0
            ? (aleb - alea) / capitalSecurity
            : 0;

        cyRarocResult = Math.round(cyRarocResult * 100) / 100;

        let obj = await crqFormula.findOne({ where: { AssetFkId } });

        if (!obj) {
            await crqFormula.create({
                AssetFkId,
                CyRaroc: cyRarocResult,
            });
        } else {
            await crqFormula.update(
                { CyRaroc: cyRarocResult },
                { where: { AssetFkId } }
            );
        }
    }
    return true;
};


exports.calculateCdf = async (zoneId) => {
    let whereCondition = `WHERE am.ZoneId=${zoneId}`;
    let query = `
        SELECT DISTINCT am.Id AS AssetFkId, ac.EventOfOccurance
        FROM ${assetMaster} am
        INNER JOIN ${assetCrq} ac ON ac.AssetFkId = am.Id
        ${whereCondition};
    `;

    const assets = await sequelize.query(query, {
        type: QueryTypes.SELECT,
    });

    if (assets && assets.length > 0) {
        const totalFailure = assets.reduce((sum, item) => sum + item.EventOfOccurance, 0);
        const avgEventOfOccurance = totalFailure / assets.length;
        const expValue = Math.exp(-avgEventOfOccurance);

        for (const asset of assets) {
            const { AssetFkId, EventOfOccurance } = asset;

            const fact = factorial(EventOfOccurance);
            const cdfResult = fact !== 0 ? (avgEventOfOccurance * expValue) / fact : 0;
            const averageProb = Math.pow(0.9, avgEventOfOccurance);
            const finalResult = (cdfResult * averageProb) * 100;

            let obj = await crqFormula.findOne({ where: { AssetFkId } });
            if (!obj) {
                await crqFormula.create({
                    AssetFkId,
                    Cdf: finalResult,
                });
            } else {
                await crqFormula.update(
                    { Cdf: finalResult },
                    { where: { AssetFkId } }
                );
            }
        }
    }
    return true;
};

exports.calculateNpv = async (zoneId) => {
    let whereCondition = `WHERE am.ZoneId=${zoneId}`;
    let query = `
        SELECT DISTINCT(am.Id) AS AssetFkId, ad.ALE_b, ad.ALE_a, ad.Depreciation, ad.AssetValue, ad.TotalYear
        FROM ${assetMaster} am
        INNER JOIN ${crqAssetData} ad ON ad.AssetFkId = am.Id
        ${whereCondition};
    `;

    const assets = await sequelize.query(query, {
        type: QueryTypes.SELECT,
    });

    for (const asset of assets) {
        const { AssetFkId, ALE_b, ALE_a, Depreciation, AssetValue, TotalYear } = asset;

        const aleb = parseFloat(ALE_b) || 0;
        const alea = parseFloat(ALE_a) || 0;
        const depreciation = parseFloat(Depreciation) || 0;
        const assetValue = parseFloat(AssetValue) || 0;
        const totalYear = parseInt(TotalYear) || 1;

        let totalNpv = 0;
        for (let i = 1; i <= totalYear; i++) {
            totalNpv += (aleb - alea) / Math.pow((1 + depreciation), i);
        }
        totalNpv -= assetValue;

        totalNpv = Math.round(totalNpv * 100) / 100;

        let obj = await crqFormula.findOne({ where: { AssetFkId } });

        if (!obj) {
            await crqFormula.create({
                AssetFkId,
                TotalNpv: totalNpv,
            });
        } else {
            await crqFormula.update(
                { TotalNpv: totalNpv },
                { where: { AssetFkId } }
            );
        }
    }
    return true;
};

exports.calculateFinancialBenefits = async (zoneId) => {
    let whereCondition = `WHERE am.ZoneId=${zoneId}`;
    let query = `
        SELECT DISTINCT am.Id AS AssetFkId, ac.ReductionInLossesMLSI, ac.CapitalCostInPercent, ac.PotentialLosses
        FROM ${assetMaster} am
        INNER JOIN ${assetCrq} ac ON ac.AssetFkId = am.Id
        ${whereCondition};
    `;

    const assets = await sequelize.query(query, {
        type: QueryTypes.SELECT,
    });

    for (const asset of assets) {
        const { AssetFkId, ReductionInLossesMLSI, CapitalCostInPercent, PotentialLosses } = asset;

        const capitalCostInPercent = parseFloat(CapitalCostInPercent) / 100 || 0;
        const reductionInLossesMLSI = parseFloat(ReductionInLossesMLSI) || 0;
        const potentialLosses = parseFloat(PotentialLosses) || 0;

        const value1 = reductionInLossesMLSI + (capitalCostInPercent * potentialLosses);
        const resultFb = value1 / potentialLosses;

        let obj = await crqFormula.findOne({ where: { AssetFkId } });
        if (!obj) {
            await crqFormula.create({
                AssetFkId,
                FinancialBenefits: resultFb,
            });
        } else {
            await crqFormula.update(
                { FinancialBenefits: resultFb },
                { where: { AssetFkId } }
            );
        }
    }
    return true;
};

exports.AssetCrqZScore = async (zoneId) => {
    let whereCondition = `WHERE am.ZoneId=${zoneId}`;
    let query = `
        SELECT DISTINCT am.Id AS AssetFkId, am.HostIp, ROUND(ac.ZScore, 1) as ZScore, zi.Value
        FROM (
            SELECT 
                AssetFkId, 
                ROUND(((AssetExpectedLoss - AVG(AssetExpectedLoss) OVER()) / COUNT(Id) OVER()), 1) as ZScore
            FROM ${assetCrq}
        ) as ac
        INNER JOIN \`${zScore}\` zi ON ac.ZScore = zi.ZIndex
        INNER JOIN ${assetMaster} am ON am.Id = ac.AssetFkId
        INNER JOIN ${scannerResult} sr ON sr.AssetFkId = am.Id
        ${whereCondition}
        ORDER BY ac.AssetFkId;`;

    const assets = await sequelize.query(query, {
        type: QueryTypes.SELECT,
    });

    if (assets && assets.length > 0) {
        for (const asset of assets) {
            const { AssetFkId, ZScore, Value } = asset;
            const ZValue = Value;
            const roundedZScore = parseFloat(ZScore) || 0;

            let obj = await crqFormula.findOne({ where: { AssetFkId } });
            if (!obj) {
                await crqFormula.create({
                    AssetFkId,
                    ZValue,
                    ZScore: roundedZScore,
                });
            } else {
                await crqFormula.update(
                    { ZValue, ZScore: roundedZScore },
                    { where: { AssetFkId } }
                );
            }
        }
    }
    return true;
};


exports.calculateScoi = async (zoneId) => {
    let whereCondition = `WHERE am.ZoneId=${zoneId}`;
    let query = `
        SELECT DISTINCT(am.Id) AS AssetFkId, am.HostIp, ad.ALE_b, ad.ALE_a, ad.SecurityCost
        FROM ${assetMaster} am
        INNER JOIN ${crqAssetData} ad ON ad.AssetFkId = am.Id
        INNER JOIN ${scannerResult} sr ON sr.AssetFkId = am.Id
        ${whereCondition};
    `;

    const assets = await sequelize.query(query, {
        type: QueryTypes.SELECT,
    });

    for (const asset of assets) {
        const { AssetFkId, ALE_b, ALE_a, SecurityCost
        } = asset;

        const riskReduction = ALE_b - ALE_a;

        const resultScoi = parseFloat((riskReduction / SecurityCost).toFixed(2));

        let obj = await crqFormula.findOne({ where: { AssetFkId } });
        if (!obj) {
            await crqFormula.create({
                AssetFkId,
                Scoi: resultScoi,
            });
        } else {
            await crqFormula.update(
                { Scoi: resultScoi },
                { where: { AssetFkId } }
            );
        }
    }
    return true;
};


exports.calculateCcsr = async (zoneId) => {
    let whereCondition = `WHERE am.ZoneId=${zoneId}`;
    let query = `
        SELECT DISTINCT(am.Id) AS AssetFkId, am.HostIp, ad.ALE_b, ad.ALE_a, ad.SecurityCost
        FROM ${assetMaster} am
        INNER JOIN ${crqAssetData} ad ON ad.AssetFkId = am.Id
        INNER JOIN ${scannerResult} sr ON sr.AssetFkId = am.Id
        ${whereCondition};
    `;

    const assets = await sequelize.query(query, {
        type: QueryTypes.SELECT,
    });

    for (const asset of assets) {
        const { AssetFkId, ALE_b, ALE_a, SecurityCost
        } = asset;

        const riskReduction = ALE_b - ALE_a;

        const resultCcsr = parseFloat(((riskReduction / SecurityCost) * 100).toFixed(2));

        let obj = await crqFormula.findOne({ where: { AssetFkId } });
        if (!obj) {
            await crqFormula.create({
                AssetFkId,
                Ccsr: resultCcsr,
            });
        } else {
            await crqFormula.update(
                { Ccsr: resultCcsr },
                { where: { AssetFkId } }
            );
        }
    }
    return true;
};

exports.calculateCyVar = async (zoneId) => {
    let whereCondition = `WHERE am.ZoneId=${zoneId}`;
    let query = `
        SELECT DISTINCT(am.Id) AS AssetFkId, am.HostIp, ad.NumberOfPastIncidents, ad.TotalObservedPeriod, ad.EstimatedLossPerEvent
        FROM ${assetMaster} am
        INNER JOIN ${crqAssetData} ad ON ad.AssetFkId = am.Id
        INNER JOIN ${scannerResult} sr ON sr.AssetFkId = am.Id
        ${whereCondition};
    `;

    const assets = await sequelize.query(query, {
        type: QueryTypes.SELECT,
    });

    for (const asset of assets) {
        const { AssetFkId, NumberOfPastIncidents, TotalObservedPeriod, EstimatedLossPerEvent } = asset;

        //console.log("NumberOfPastIncidents: ", NumberOfPastIncidents);

        //console.log("TotalObservedPeriod: ", TotalObservedPeriod);

        const probabilityOfOccurrence = parseFloat(((NumberOfPastIncidents + 1) / (TotalObservedPeriod + 2)).toFixed(2));

        //console.log("Proability OF OCcurence", probabilityOfOccurrence);

        //console.log("EstimatedLossPerEvent: ", EstimatedLossPerEvent);

        const resultCyVar = parseFloat((probabilityOfOccurrence * TotalObservedPeriod * EstimatedLossPerEvent).toFixed(2));

        let obj = await crqFormula.findOne({ where: { AssetFkId } });
        if (!obj) {
            await crqFormula.create({
                AssetFkId,
                CyVar: resultCyVar,
            });
        } else {
            await crqFormula.update(
                { CyVar: resultCyVar },
                { where: { AssetFkId } }
            );
        }
    }
    return true;
};





exports.calculateCyroc = async (zoneId) => {
    let whereCondition = `WHERE am.ZoneId=${zoneId}`;
    let query = `
        SELECT DISTINCT(am.Id) AS AssetFkId, ad.ALE_b, ad.ALE_a, ad.CapitalSecurity
        FROM ${assetMaster} am
        INNER JOIN ${crqAssetData} ad ON ad.AssetFkId = am.Id
        ${whereCondition};
    `;

    const assets = await sequelize.query(query, {
        type: QueryTypes.SELECT,
    });

    for (const asset of assets) {
        const { AssetFkId, ALE_b, ALE_a, CapitalSecurity } = asset;

        const aleb = parseFloat(ALE_b) || 0;
        const alea = parseFloat(ALE_a) || 0;
        const capitalSecurity = parseFloat(CapitalSecurity) || 0;

        let cyRarocResult = capitalSecurity !== 0
            ? (aleb - alea) / capitalSecurity
            : 0;

        cyRarocResult = Math.round(cyRarocResult * 100) / 100;

        let obj = await crqFormula.findOne({ where: { AssetFkId } });

        if (!obj) {
            await crqFormula.create({
                AssetFkId,
                CyRaroc: cyRarocResult,
            });
        } else {
            await crqFormula.update(
                { CyRaroc: cyRarocResult },
                { where: { AssetFkId } }
            );
        }
    }
    return true;
};




exports.calculateCrqMetrics = async (zoneId) => {
    let rosi = await this.calculateRosi(zoneId);
    let rarosi = await this.calculateRaRosi(zoneId);
    let raroc = await this.calculateRaroc(zoneId);
    let cyraroc = await this.calculateCyRaroc(zoneId);
    let npv = await this.calculateNpv(zoneId);
    let scoi = await this.calculateScoi(zoneId);
    let ccsr = await this.calculateCcsr(zoneId);
    let cyvar = await this.calculateCyVar(zoneId);
    return true;
};