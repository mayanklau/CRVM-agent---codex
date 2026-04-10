const loggerObj      = require("../../../core/logger.js");
const { QueryTypes } = require('sequelize');
const sequelize      = require("../../../core/mysql-db.js");
const tableAlias     = require("../../../config/tableAlias.js");
 
const assetDiscovery = tableAlias.assetDiscovery;
 
const paginationFunc = async (pageNumber, pageSize) => {
    if (pageNumber === undefined || pageSize === undefined) {
        return { limit: Number(20), offset: Number(0) };
    }
    return {
        limit:  Number(pageSize),
        offset: Number((pageNumber - 1) * pageSize),
    };
};
 
exports.getAssetDiscoveryList = async (req, res) => {
    let { pageNumber, pageSize } = req.query;
    let paginationData = await paginationFunc(pageNumber, pageSize);
 
    let replacements = {
        limit:  parseInt(paginationData.limit),
        offset: parseInt(paginationData.offset),
    };
 
    try {
        const query = `
            SELECT
                COUNT(1) OVER()   AS totalCount,
                Id,
                SwitchIp,
                ConnectedDeviceIp,
                Mac,
                Hostname,
                Vendor,
                Category,
                DeviceHint,
                Location,
                IsActive,
                CreatedDate,
                UpdatedDate
            FROM ${assetDiscovery}
            ORDER BY CreatedDate DESC
            LIMIT :limit OFFSET :offset
        `;
 
        const result = await sequelize.query(query, {
            replacements,
            type: QueryTypes.SELECT,
        });
 
        if (result && result.length > 0) {
            return res.status(200).json({
                success:      "True",
                message:      "Asset Discovery Details Found",
                payload:      result,
                payloadCount: result.length,
                netCount:     result[0].totalCount ? parseInt(result[0].totalCount) : 0,
            });
        }
 
        return res.status(200).json({
            success:      "False",
            message:      "Asset Discovery Details Not Found",
            payload:      [],
            payloadCount: 0,
            netCount:     0,
        });
 
    } catch (error) {
        loggerObj.writeLogError(
            "getAssetDiscoveryList",
            error.message    || "",
            error.statusCode || "",
            error.stack      || ""
        );
        return res.status(500).json({ error: error.message });
    }
};
 
exports.getAssetDiscoveryCardCounts = async (req, res) => {
    try {
        const query = `
            SELECT
                COUNT(*)  AS TotalDevices,
 
                COUNT(DISTINCT CASE
                    WHEN ConnectedDeviceIp IS NOT NULL
                    AND  ConnectedDeviceIp <> ''
                    THEN ConnectedDeviceIp END
                ) AS IpCount,
 
                COUNT(DISTINCT CASE
                    WHEN Mac IS NOT NULL
                    AND  Mac <> ''
                    AND  Mac <> '-'
                    THEN Mac END
                ) AS MacCount,
 
                COUNT(DISTINCT CASE
                    WHEN Hostname IS NOT NULL
                    AND  Hostname <> ''
                    AND  Hostname <> '-'
                    THEN Hostname END
                ) AS HostnameCount
 
            FROM ${assetDiscovery}
        `;
 
        const result = await sequelize.query(query, { type: QueryTypes.SELECT });
        const data   = result[0] || {};
 
        return res.status(200).json({
            success: "True",
            message: "Asset Discovery Card Counts",
            payload: {
                TotalDevices: Number(data.TotalDevices  || 0),
                IpCount:      Number(data.IpCount       || 0),
                MacCount:     Number(data.MacCount      || 0),
                Hostnames:    Number(data.HostnameCount || 0),
            },
        });
 
    } catch (error) {
        loggerObj.writeLogError(
            "getAssetDiscoveryCardCounts",
            error.message    || "",
            error.statusCode || "",
            error.stack      || ""
        );
        return res.status(500).json({ error: error. Message });
    }
};