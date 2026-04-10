const constant = require("../config/constant");
const sequelize = require("../core/mysql-db");
const { QueryTypes } = require('sequelize');
const { Op } = require('sequelize');
const axios = require("axios");
const { isArray } = require("underscore");
const tableAlias = require("../config/tableAlias");
const vulDiscoveryScoreCalModel = require("../module/models/vulDiscoveryScoreCal");
const vulDiscoveryScoreModel = require("../module/models/vulDiscoveryScore");
const crvmScoreModel = require("../module/models/crvmVulScore");

const scannerResult = tableAlias.scannerResult;
const assetMaster = tableAlias.assetMaster;
const vulScoreDiscoveryCal = tableAlias.vulScoreDiscoveryCal;
const kevDataCisa = tableAlias.kevDataCisa;
const ransomwareDataCisa = tableAlias.ransomwareDataCisa;
const owaspTopTen = tableAlias.owaspTopTen;
const nessusHostCweMapping = tableAlias.nessusHostCweMapping;
const epssDataFirstOrg = tableAlias.epssDataFirstOrg;
const exploitDBData = tableAlias.exploitDbData;
const owaspCweMapping = tableAlias.owaspCweMapping;

exports.setVulDisoveryScore = async (zoneId, scannerId, scanRefNumber) => {
    try {
        let cvssScore = await getCVSSScore(zoneId, scannerId, scanRefNumber);
        let kevScore = await getKEVScore(zoneId, scannerId, scanRefNumber);
        let ransomwareScore = await getRansomwareScore(zoneId, scannerId, scanRefNumber);
        let owsapScore = await getOWSAPScore(zoneId, scannerId, scanRefNumber);
        let epssScore = await getEPSSScore(zoneId, scannerId, scanRefNumber);
        let exploitDbScore = await getExploitDbScore(zoneId, scannerId, scanRefNumber);
        let cweScore = await getCWEScore(zoneId, scannerId, scanRefNumber);
        let result = await getFinalResult(zoneId, scannerId, scanRefNumber);

        return true;
    } catch (error) {
        return false;
        //console.log("error is:" + error);
    }
}


const getCVSSScore = async (zoneId, scannerId, scanRefNumber) => {
    let query = `select AssetFkId, avg(COALESCE(Cvss3BaseSCore,0)) as CvssScore from ${scannerResult} sr inner join ${assetMaster} am on am.Id=sr.AssetFkId where am.ZoneId=${zoneId} and sr.ScannerId=${scannerId} and sr.ScanRefNumber=${scanRefNumber} group by AssetFkId;`
    let result = await sequelize.query(`${query}`, { type: QueryTypes.SELECT });
    if (result && isArray(result) && result.length > 0) {
        for (let x in result) {
            let AssetFkId = result[x]["AssetFkId"];
            let CvssScore = parseFloat(result[x]["CvssScore"]).toFixed(1);
            let obj = await vulDiscoveryScoreCalModel.findOne({ where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber } });
            if (!obj) {
                let createObj = await vulDiscoveryScoreCalModel.create({
                    AssetFkId: AssetFkId,
                    ScannerId: scannerId,
                    ScanRefNumber: scanRefNumber,
                    CVSSScore: CvssScore
                });
            } else {
                let updateObj = await vulDiscoveryScoreCalModel.update({ CVSSScore: CvssScore }, { where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber } });
            }
        }
    }
    return true;
}

const getKEVScore = async (zoneId, scannerId, scanRefNumber) => {
    let query = `select Id as AssetFkId from ${assetMaster} am where am.ZoneId=${zoneId};`;
    let result = await sequelize.query(`${query}`, { type: QueryTypes.SELECT });
    if (result && isArray(result) && result.length > 0) {
        for (let x in result) {
            let score = 0;
            let AssetFkId = result[x]["AssetFkId"];
            let query2 = `SELECT AssetFkId FROM ${scannerResult} vl Inner join ${assetMaster} am on am.Id=vl.AssetFkId INNER JOIN ${kevDataCisa} kevl ON vl.CveId=kevl.cveID where vl.ScannerId=${scannerId} and vl.ScanRefNumber=${scanRefNumber} group by AssetFkId having AssetFkId = "${AssetFkId}"`
            let obj2 = await sequelize.query(`${query2}`, { type: QueryTypes.SELECT });
            if (obj2 && isArray(obj2) && obj2.length > 0) {
                score = 10;
            }

            let obj = await vulDiscoveryScoreCalModel.findOne({ where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber } });
            if (!obj) {
                let createObj = await vulDiscoveryScoreCalModel.create({
                    AssetFkId: AssetFkId,
                    ScannerId: scannerId,
                    ScanRefNumber: scanRefNumber,
                    KEVScore: score
                });
            } else {
                let updateObj = await vulDiscoveryScoreCalModel.update({ KEVScore: score }, { where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber } });
            }
        }
    }

    return true;
}

const getRansomwareScore = async (zoneId, scannerId, scanRefNumber) => {
    let query = `select Id as AssetFkId from ${assetMaster} am where am.ZoneId=${zoneId};`;
    let result = await sequelize.query(`${query}`, { type: QueryTypes.SELECT });
    if (result && isArray(result) && result.length > 0) {
        for (let x in result) {
            let score = 0;
            let AssetFkId = result[x]["AssetFkId"];
            let query2 = `SELECT vl.AssetFkId FROM ${scannerResult} vl Inner join ${assetMaster} am on am.Id=vl.AssetFkId INNER JOIN ${ransomwareDataCisa} kevl ON vl.CveId = kevl.cveID where vl.ScannerId=${scannerId} and vl.ScanRefNumber=${scanRefNumber} group by vl.AssetFkId having vl.AssetFkId =${AssetFkId};`
            let obj2 = await sequelize.query(`${query2}`, { type: QueryTypes.SELECT });
            if (obj2 && isArray(obj2) && obj2.length > 0) {
                score = 10;
            }

            let obj = await vulDiscoveryScoreCalModel.findOne({ where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber } });
            if (!obj) {
                let createObj = await vulDiscoveryScoreCalModel.create({
                    AssetFkId: AssetFkId,
                    ScannerId: scannerId,
                    ScanRefNumber: scanRefNumber,
                    RansomwareScore: score
                });
            } else {
                let updateObj = await vulDiscoveryScoreCalModel.update({ RansomwareScore: score }, { where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber } });
            }
        }
    }
    return true;
}
const getOWSAPScore = async (zoneId, scannerId, scanRefNumber) => {
    let query = `select Id as AssetFkId from ${assetMaster} am where am.ZoneId=${zoneId};`;
    let result = await sequelize.query(`${query}`, { type: QueryTypes.SELECT });
    if (result && isArray(result) && result.length > 0) {
        for (let x in result) {
            let score = 0;
            let AssetFkId = result[x]["AssetFkId"];
            if (scannerId == 1) {
                let query2 = `select distinct(cm.CWE) as CWE from ${nessusHostCweMapping} cm Inner join ${assetMaster} am on am.Id=cm.AssetFkId inner join ${owaspTopTen} ow on ow.CWEID = concat("CWE-",cm.CWE) where cm.AssetFkId=${AssetFkId} and ScanRefNumber=${scanRefNumber}`;
                let obj2 = await sequelize.query(`${query2}`, { type: QueryTypes.SELECT });
                if (obj2 && isArray(obj2) && obj2.length > 0) {
                    let length = obj2.length;
                    let sum = 0;
                    for (let y in obj2) {
                        let cwe = obj2[y]["CWE"];
                        let query3 = `select Score from ${owaspCweMapping} where CWE="${cwe}";`;
                        let obj3 = await sequelize.query(`${query3}`, { type: QueryTypes.SELECT });
                        let current_cwe_score = 0;
                        if (obj3 && isArray(obj3) && obj3.length > 0) {
                            current_cwe_score = parseInt(obj3[0]["Score"]);
                        }
                        sum += current_cwe_score;
                    }
                    score = sum / (length * 10);
                }
            }

            let obj = await vulDiscoveryScoreCalModel.findOne({ where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber } });
            if (!obj) {
                let createObj = await vulDiscoveryScoreCalModel.create({
                    AssetFkId: AssetFkId,
                    ScannerId: scannerId,
                    ScanRefNumber: scanRefNumber,
                    OWSAPTopTenScore: score
                });
            } else {
                let updateObj = await vulDiscoveryScoreCalModel.update({ OWSAPTopTenScore: score }, { where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber } });
            }
        }
    }

    return true;
}

const getEPSSScore = async (zoneId, scannerId, scanRefNumber) => {
    let query = `select Id as AssetFkId from ${assetMaster} am where am.ZoneId=${zoneId};`;
    let result = await sequelize.query(`${query}`, { type: QueryTypes.SELECT });
    if (result && isArray(result) && result.length > 0) {
        for (let x in result) {
            let score = 0;
            let AssetFkId = result[x]["AssetFkId"];
            let query2 = `select avg(EPSSValue)*10 as EPSSValue from ${epssDataFirstOrg} ep inner join ${scannerResult} ns on ns.CveId = ep.cveID inner join ${assetMaster} am on am.Id=ns.AssetFkId where am.ZoneId=${zoneId} and ns.ScannerId=${scannerId} and ns.ScanRefNumber=${scanRefNumber} and ns.AssetFkId=${AssetFkId};`
            let obj2 = await sequelize.query(`${query2}`, { type: QueryTypes.SELECT });
            if (obj2 && isArray(obj2) && obj2.length > 0) {
                let epssScore = obj2[0]["EPSSValue"] ? obj2[0]["EPSSValue"] : 0;
                epssScore = parseFloat(epssScore, 1);
                if (epssScore >= 0.9) {
                    score = 10;
                } else if (epssScore >= 0.7 && epssScore < 0.9) {
                    score = 6.9;
                } else if (epssScore >= 0.4 && epssScore < 0.7) {
                    score = 4.9;
                } else if (epssScore < 0.4) {
                    score = 0;
                }
            }

            let obj = await vulDiscoveryScoreCalModel.findOne({ where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber } });
            if (!obj) {
                let createObj = await vulDiscoveryScoreCalModel.create({
                    AssetFkId: AssetFkId,
                    ScannerId: scannerId,
                    ScanRefNumber: scanRefNumber,
                    EPSSScore: score
                });
            } else {
                let updateObj = await vulDiscoveryScoreCalModel.update({ EPSSScore: score }, { where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber } });
            }
        }
    }
    return true;
}

const getExploitDbScore = async (zoneId, scannerId, scanRefNumber) => {
    let query = `select Id as AssetFkId from ${assetMaster} am where am.ZoneId=${zoneId};`;
    let result = await sequelize.query(`${query}`, { type: QueryTypes.SELECT });
    if (result && isArray(result) && result.length > 0) {
        for (let x in result) {
            let score = 0;
            let AssetFkId = result[x]["AssetFkId"];
            let query2 = `SELECT DISTINCT(AssetFkId) FROM ${exploitDBData} exp INNER JOIN ${scannerResult} vl on exp.CVEID = vl.CveId Inner join ${assetMaster} am on am.Id=vl.AssetFkId where am.ZoneId=${zoneId} and vl.ScannerId=${scannerId} and vl.ScanRefNumber=${scanRefNumber} and AssetFkId=${AssetFkId}`;
            let obj2 = await sequelize.query(`${query2}`, { type: QueryTypes.SELECT });
            if (obj2 && isArray(obj2) && obj2.length > 0) {
                score = 10;
            }

            let obj = await vulDiscoveryScoreCalModel.findOne({ where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber } });
            if (!obj) {
                let createObj = await vulDiscoveryScoreCalModel.create({
                    AssetFkId: AssetFkId,
                    ScannerId: scannerId,
                    ScanRefNumber: scanRefNumber,
                    ExploitDbScore: score
                });
            } else {
                let updateObj = await vulDiscoveryScoreCalModel.update({ ExploitDbScore: score }, { where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber } });
            }
        }
    }
    return true;
}


const getCWEScore = async (zoneId, scannerId, scanRefNumber) => {
    let query = `select Id as AssetFkId from ${assetMaster} am where am.ZoneId=${zoneId};`;
    let result = await sequelize.query(`${query}`, { type: QueryTypes.SELECT });
    if (result && isArray(result) && result.length > 0) {
        for (let x in result) {
            let score = 5;
            let AssetFkId = result[x]["AssetFkId"];
            if (scannerId == 1) {
                let query2 = `select Count(1) as Count from ${nessusHostCweMapping} cm inner join ${assetMaster} am on am.Id=cm.AssetFkId where am.ZoneId=${zoneId} and cm.ScanRefNumber=${scanRefNumber} and cm.AssetFkId=${AssetFkId};`;
                let obj2 = await sequelize.query(`${query2}`, { type: QueryTypes.SELECT });
                if (obj2 && isArray(obj2) && obj2.length > 0) {
                    let cweCount = obj2[0]["Count"] ? obj2[0]["Count"] : 0;
                    if (cweCount > 0) {
                        score = 10;
                    } else {
                        score = 5;
                    }
                }
            }

            let obj = await vulDiscoveryScoreCalModel.findOne({ where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber } });
            if (!obj) {
                let createObj = await vulDiscoveryScoreCalModel.create({
                    AssetFkId: AssetFkId,
                    ScannerId: scannerId,
                    ScanRefNumber: scanRefNumber,
                    CWEScore: score
                });
            } else {
                let updateObj = await vulDiscoveryScoreCalModel.update({ CWEScore: score }, { where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber } });
            }

        }
    }
    return true;
}

const getFinalResult = async (zoneId, scannerId, scanRefNumber) => {
    let result = await sequelize.query(`select AssetFkId, CVSSScore, KEVScore, RansomwareScore, OWSAPTopTenScore, EPSSScore, ExploitDbScore, CWEScore from ${vulScoreDiscoveryCal} vs inner join ${assetMaster} am on am.Id=vs.AssetFkId where am.ZoneId=${zoneId} and vs.ScannerId=${scannerId} and vs.ScanRefNumber=${scanRefNumber}`, { type: QueryTypes.SELECT });

    if (result && isArray(result) && result.length > 0) {
        for (let x in result) {
            let AssetFkId = result[x]["AssetFkId"];
            let CVSSScore = result[x]["CVSSScore"] ? Number.parseFloat(result[x]["KEVScore"]) : null;
            let KEVScore = Number.parseFloat(result[x]["KEVScore"]);
            let RansomwareScore = Number.parseFloat(result[x]["RansomwareScore"]);
            let OWSAPTopTenScore = Number.parseFloat(result[x]["OWSAPTopTenScore"]);
            let EPSSScore = Number.parseFloat(result[x]["EPSSScore"]);
            let ExploitDbScore = Number.parseFloat(result[x]["ExploitDbScore"]);
            let CWEScore = Number.parseFloat(result[x]["CWEScore"]);

            let sum = 0;
            //console.log("CVSSScore is", CVSSScore);
            if (CVSSScore != null) {
                sum = CVSSScore + KEVScore + RansomwareScore + OWSAPTopTenScore + EPSSScore + ExploitDbScore + CWEScore;
            }
            let finalResult = parseFloat(sum / 7).toFixed(1);

            let obj = await vulDiscoveryScoreCalModel.findOne({ where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber } });

            if (!obj) {
                let createObj = await vulDiscoveryScoreCalModel.create({
                    AssetFkId: AssetFkId,
                    ScannerId: scannerId,
                    ScanRefNumber: scanRefNumber,
                    Sum: sum,
                    VulDiscoveryScore: finalResult
                });
            } else {
                let updateObj = await vulDiscoveryScoreCalModel.update({ Sum: sum, VulDiscoveryScore: finalResult }, {
                    where: {
                        AssetFkId: AssetFkId,
                        ScannerId: scannerId,
                        ScanRefNumber: scanRefNumber
                    }
                });
            }


            let obj2 = await vulDiscoveryScoreModel.findOne({ where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber } });

            if (!obj2) {
                let createObj = await vulDiscoveryScoreModel.create({
                    AssetFkId: AssetFkId,
                    ScannerId: scannerId,
                    ScanRefNumber: scanRefNumber,
                    VulDiscoveryScore: finalResult
                });
            } else {
                let updateObj = await vulDiscoveryScoreModel.update({ VulDiscoveryScore: finalResult }, {
                    where: {
                        AssetFkId: AssetFkId,
                        ScannerId: scannerId,
                        ScanRefNumber: scanRefNumber
                    }
                });
            }

            let obj3 = await crvmScoreModel.findOne({
                where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber }
            });
            if (!obj3) {
                let createObj = await crvmScoreModel.create({
                    AssetFkId: AssetFkId,
                    ScannerId: scannerId,
                    ScanRefNumber: scanRefNumber,
                    VulDiscoveryScore: finalResult
                });
            } else {
                let updateObj = await crvmScoreModel.update({ VulDiscoveryScore: finalResult }, { where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber } });
            }
        }
    }
}

