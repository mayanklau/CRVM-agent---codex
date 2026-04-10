const constant = require("../../../config/constant.js");
const loggerObj = require("../../../core/logger.js");
const fs = require("fs");
const csv = require("csv-parser");
const sequelize = require("../../../core/mysql-db");
const riskAcceptance = require("../../models/riskAcceptanceVulnerabilityTitle.js");
const assetMasterModel = require("../../models//assetMasterMain.js");
const riskAcceptanceUploads = require("../../models/riskAcceptanceUpload.js");
const assetInherentRiskModel = require("../../models/assetInherentRisk.js");
const { QueryTypes } = require("sequelize");
const moment = require("moment");
const tableAlias = require("../../../config/tableAlias.js");
const hardwareTable = tableAlias.assetHardware;
const riskAcceptanceUploadTable = tableAlias.riskAcceptanceUpload;
const riskAcceptanceVulnerabilityTitle =
  tableAlias.riskAcceptanceVulnerabilityTitle;
const riskAcceptanceVulnerabilityTitleModel = require("../../models/riskAcceptanceVulnerabilityTitle.js");
const assetMaster = tableAlias.assetMaster;
const scannerResult = tableAlias.scannerResult;
const assetAdversarialModel = require("../../models/scannerResult.js");
const { Op } = require("sequelize");
const { isIP } = require("validator");

paginationFunc = async (pageNumber, pageSize) => {
  var limit, offset;
  if (pageNumber == undefined || pageSize == undefined) {
    return {
      limit: Number(20),
      offset: Number(0),
    };
  }
  return {
    limit: Number(pageSize),
    offset: Number((pageNumber - 1) * pageSize),
  };
};

async function readCSV(filePath) {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (data) => results.push(data))
      .on("end", () => resolve(results))
      .on("error", (error) => reject(error));
  });
}

exports.addRiskAcceptanceVulnerability = async (req, res, next) => {
  let { userid, zoneId, scannerId } = req.query;
  let replacements = { zoneId: zoneId, scannerId: scannerId };
  let transaction;
  try {
    const fileName = req.file.filename;
    let filePath = req.file.path;
    filePath = filePath.replace("temp\\", "temp/");

    const csvData = await readCSV(filePath);

    const errors = [];
    const validData = [];

    csvData.forEach((row, index) => {
      const rowIndex = index + 1;
      let hasErrors = false;

      if (Object.values(row).every((value) => !value.trim())) {
        return;
      }

      if (!row.VulnerabilityTitle || !row.VulnerabilityTitle.trim()) {
        errors.push(`Row ${rowIndex}: VulnerabilityTitle is missing or empty`);
        hasErrors = true;
      } else {
        const sanitizedVulnerabilityTitle = escape(VulnerabilityTitle);
      }

      if (!row.IpAddress || !row.IpAddress.trim()) {
        errors.push(`Row ${rowIndex}: IpAddress is missing or empty`);
        hasErrors = true;
      } else if (!isIP(row.IpAddress.trim())) {
        errors.push(`Row ${rowIndex}: IpAddress is invalid`);
        hasErrors = true;
      }

      if (!row.StartDate || !row.StartDate.trim()) {
        errors.push(`Row ${rowIndex}: StartDate is missing or empty`);
        hasErrors = true;
      }

      if (!row.ExpiryDate || !row.ExpiryDate.trim()) {
        errors.push(`Row ${rowIndex}: ExpiryDate is missing or empty`);
        hasErrors = true;
      }

      if (!row.Reason || !row.Reason.trim()) {
        errors.push(`Row ${rowIndex}: Reason is missing or empty`);
        hasErrors = true;
      }

      if (!hasErrors) {
        validData.push(row);
      }
    });

    if (errors.length > 0) {
      return res
        .status(400)
        .json({ message: "error", error: errors.join(", ") });
    }

    if (validData.length === 0) {
      return res
        .status(400)
        .json({ message: "error", error: "CSV contains no valid data" });
    }

    transaction = await sequelize.transaction();
    const currentDate = new Date();

    const bulkUploadData = [];

    for (const row of validData) {
      const parseDate = (dateString) => {
        const formats = [
          "DD-MM-YYYY HH:mm",
          "YYYY-MM-DD HH:mm:ss",
          "MM/DD/YYYY HH:mm",
          "YYYY/MM/DD HH:mm",
          "YYYY-MM-DDTHH:mm:ss",
          "DD/MM/YYYY HH:mm",
        ];
        const date = moment(dateString, formats, true);
        if (date.isValid()) {
          return date.toDate();
        } else {
          throw new Error(`Invalid date format for date string: ${dateString}`);
        }
      };

      const asset = await assetMasterModel.findOne({
        where: {
          HostIp: { [Op.eq]: row.IpAddress.trim() },
          ZoneId: { [Op.eq]: zoneId },
        },
        transaction,
      });

      const assetFkId = asset ? asset.Id : null;
      if (!Number.isInteger(assetFkId)) {
        throw new Error("Invalid AssetFkId");
      }
      const sanitizedVulnerabilityTitle =
        row.VulnerabilityTitle && typeof row.VulnerabilityTitle === "string"
          ? escape(row.VulnerabilityTitle.trim())
          : null;
      bulkUploadData.push({
        UserId: userid,
        ScannerId: scannerId,
        AssetFkId: assetFkId,
        VulnerabilityTitle: sanitizedVulnerabilityTitle,
        StartDate: row.StartDate ? parseDate(row.StartDate.trim()) : null,
        ExpiryDate: row.ExpiryDate ? parseDate(row.ExpiryDate.trim()) : null,
        Reason: row.Reason ? row.Reason.trim() : null,
        Filename: fileName,
        Status: "Pending",
        CreatedDate: currentDate,
        UpdatedDate: currentDate,
        IsActive: true,
      });
    }

    await riskAcceptanceUploads.bulkCreate(bulkUploadData, { transaction });

    await transaction.commit();

    fs.unlinkSync(filePath);

    try {
      res.status(200).json({
        Status: "The File has been Uploaded Successfully",
        filename: fileName,
      });
    } catch (responseError) {
      console.error("Response Error:", responseError);
      if (transaction) {
        await transaction.rollback();
      }
      // Log error
      loggerObj.writeLogError(
        "addRiskAcceptanceVulnerability",
        "Error sending response",
        "",
        responseError.stack,
      );
      return res
        .status(500)
        .json({ error: "Internal server error while sending response" });
    }
  } catch (error) {
    // Rollback transaction if any error occurs
    if (transaction) {
      await transaction.rollback();
    }

    //console.log("Error in addRiskAcceptanceVulnerability:", error);
    const errorMessage = error.message || "";
    const errorStatusCode = error.statusCode || "";
    const errorStack = error.stack || "";

    // Write error in log file
    loggerObj.writeLogError(
      "addRiskAcceptanceVulnerability",
      errorMessage,
      errorStatusCode,
      errorStack,
    );

    return res.status(500).json({ error: errorMessage });
  }
};

exports.addRiskAcceptanceIP = async (req, res, next) => {
  let { userid, zoneId, scannerId } = req.query;
  let replacements = { zoneId: zoneId, scannerId: scannerId };
  let transaction;

  try {
    const fileName = req.file.filename;
    let filePath = req.file.path;
    filePath = filePath.replace("temp\\", "temp/");

    // Read and parse the CSV file
    const csvData = await readCSV(filePath);
    //console.log("CSV Data:", csvData);

    const errors = [];
    const validData = [];

    // Filter out rows with missing or invalid data and collect errors
    csvData.forEach((row, index) => {
      const rowIndex = index + 1;
      let hasErrors = false;

      if (!row.VulnerabilityTitle || !row.VulnerabilityTitle.trim()) {
        errors.push(`Row ${rowIndex}: VulnerabilityTitle is missing or empty`);
        hasErrors = true;
      } else {
        const sanitizedVulnerabilityTitle = escape(VulnerabilityTitle);
      }

      if (!row.IpAddress || !row.IpAddress.trim()) {
        errors.push(`Row ${rowIndex}: IpAddress is missing or empty`);
        hasErrors = true;
      } else if (!isIP(row.IpAddress.trim())) {
        errors.push(`Row ${rowIndex}: IpAddress is invalid`);
        hasErrors = true;
      }

      if (!row.StartDate || !row.StartDate.trim()) {
        errors.push(`Row ${rowIndex}: StartDate is missing or empty`);
        hasErrors = true;
      }

      if (!row.ExpiryDate || !row.ExpiryDate.trim()) {
        errors.push(`Row ${rowIndex}: ExpiryDate is missing or empty`);
        hasErrors = true;
      }

      if (!row.Reason || !row.Reason.trim()) {
        errors.push(`Row ${rowIndex}: Reason is missing or empty`);
        hasErrors = true;
      }

      if (!hasErrors) {
        validData.push(row);
      }
    });

    // Check if there are any errors
    if (errors.length > 0) {
      return res
        .status(400)
        .json({ message: "error", error: errors.join(", ") });
    }

    // Check if valid data is empty
    if (validData.length === 0) {
      return res
        .status(400)
        .json({ message: "error", error: "CSV contains no valid data" });
    }

    // Start a new transaction
    transaction = await sequelize.transaction();
    const currentDate = new Date();

    // Map valid CSV data to bulk upload data format
    const bulkUploadData = await Promise.all(
      validData.map(async (row) => {
        const parseDate = (dateString) => {
          const formats = [
            "DD-MM-YYYY HH:mm",
            "YYYY-MM-DD HH:mm:ss",
            "MM/DD/YYYY HH:mm",
            "YYYY/MM/DD HH:mm",
            "YYYY-MM-DDTHH:mm:ss",
            "DD/MM/YYYY HH:mm",
          ];
          const date = moment(dateString, formats, true);
          if (date.isValid()) {
            return date.toDate();
          } else {
            throw new Error(
              `Invalid date format for date string: ${dateString}`,
            );
          }
        };

        // Check AssetFkId based on zoneId and IpAddress
        const asset = await assetMasterModel.findOne({
          where: {
            HostIp: { [Op.eq]: row.IpAddress.trim() },
            ZoneId: { [Op.eq]: zoneId },
          },
          transaction,
        });

        const assetFkId = asset ? asset.Id : asset.Id;

        if (!assetFkId) {
          errors.push(
            `No Asset Id found for IP Address: ${row.IpAddress.trim()}`,
          );
        }

        if (!Number.isInteger(assetFkId)) {
          throw new Error("Invalid AssetFkId");
        }

        return {
          UserId: userid,
          AssetFkId: assetFkId,
          ScannerId: scannerId,
          StartDate: row.StartDate ? parseDate(row.StartDate.trim()) : null,
          ExpiryDate: row.ExpiryDate ? parseDate(row.ExpiryDate.trim()) : null,
          Reason: row.Reason ? row.Reason.trim() : null,
          Filename: fileName,
          Status: "Pending",
          CreatedDate: currentDate,
          UpdatedDate: currentDate,
          IsActive: true,
        };
      }),
    );

    // Insert into riskAcceptanceUploads table
    await riskAcceptanceUploads.bulkCreate(bulkUploadData, { transaction });

    // Commit the transaction
    await transaction.commit();

    // Delete the file from temp storage
    fs.unlinkSync(filePath);

    // Send response with status and filename
    res.status(200).json({
      Status: "The File has been Uploaded Successfully",
      filename: fileName,
    });
  } catch (error) {
    // Rollback transaction if any error occurs
    if (transaction) {
      await transaction.rollback();
    }

    //console.log("Error in addRiskAcceptanceIP:", error);
    const errorMessage = error.message || "";
    const errorStatusCode = error.statusCode || "";
    const errorStack = error.stack || "";

    // Write error in log file
    loggerObj.writeLogError(
      "addRiskAcceptanceIP",
      errorMessage,
      errorStatusCode,
      errorStack,
    );

    return res.status(500).json({ error: errorMessage });
  }
};

// exports.getRiskAcceptanceCount = async (req, res, next) => {
//   try {
//     const [result] = await sequelize.query(
//       `SELECT COUNT(*) AS count FROM  ${riskAcceptanceVulnerabilityTitle}`
//     );
//     const count = result[0].count;

//     res.status(200).json({ Count: count });
//   } catch (error) {
//     console.log("Error in getRiskAcceptanceCount:", error);
//     const errorMessage = error.message || "";
//     const errorStatusCode = error.statusCode || "";
//     const errorStack = error.stack || "";

//     // Write error in log file
//     loggerObj.writeLogError(
//       "getRiskAcceptanceCount",
//       errorMessage,
//       errorStatusCode,
//       errorStack
//     );
//     return res.status(500).json({ error: errorMessage });
//   }
// };

exports.approveIpRiskAcceptance = async (req, res, next) => {
  const { data } = req.body;
  const { scannerId } = req.query;
  const errors = [];

  try {
    if (
      !data ||
      !Array.isArray(data.approved) ||
      !Array.isArray(data.rejected)
    ) {
      return res.status(400).json({ message: "Invalid request payload" });
    }

    const rejected = data.rejected;
    const approved = data.approved;

    for (const rejectedItem of rejected) {
      const Id =
        typeof rejectedItem === "number" ? rejectedItem : rejectedItem?.Id;

      const Feedback = rejectedItem?.Feedback || "";

      if (!Id || !Number.isInteger(Id)) {
        errors.push(`Invalid rejected Id`);
        continue;
      }

      const record = await riskAcceptanceUploads.findOne({
        where: { Id },
        attributes: ["IsConsidered"],
      });

      if (!record) {
        errors.push(`ID ${Id} not found`);
        continue;
      }

      if (record.IsConsidered === 1) {
        errors.push(`ID ${Id} is already updated`);
        continue;
      }

      await riskAcceptanceUploads.update(
        {
          IsConsidered: 1,
          IsRejected: 1,
          Feedback: Feedback,
          Status: "Rejected",
        },
        {
          where: {
            Id,
            IsConsidered: 0,
          },
        },
      );
    }

    for (const approvedItem of approved) {
      const { Id, UserId, Reason, StartDate, EndDate } = approvedItem;

      if (!Id || !Number.isInteger(Id)) {
        errors.push(`Invalid approved Id`);
        continue;
      }

      const record = await riskAcceptanceUploads.findOne({
        where: { Id },
        attributes: ["CpmAssetId", "IsConsidered"],
      });

      if (!record) {
        errors.push(`ID ${Id} not found`);
        continue;
      }

      if (record.IsConsidered === 1) {
        errors.push(`ID ${Id} is already updated`);
        continue;
      }

      const { CpmAssetId } = record;

      const [approvalUpdateCount] = await riskAcceptanceUploads.update(
        {
          IsConsidered: 1,
          IsApproved: 1,
          Status: "Approved",
        },
        {
          where: {
            Id,
            IsConsidered: 0,
          },
        },
      );

      if (approvalUpdateCount === 0) {
        errors.push(`Failed to update approved ID: ${Id}`);
        continue;
      }

      await assetInherentRiskModel.update(
        {
          IsException: 1,
          IpStartDate: StartDate || null,
          IpExpiryDate: EndDate || null,
          IpRiskAcceptanceCreationDate: new Date(),
          IpRiskAcceptanceReason: Reason || "",
          IpRiskAcceptanceUserId: UserId || null,
          IpRiskAcceptanceScannerId: scannerId || null,
        },
        {
          where: {
            CpmAssetId,
          },
        },
      );
    }

    if (errors.length > 0) {
      return res.status(500).json({
        message: "There were errors processing some of the requests",
        errors: errors,
      });
    }

    loggerObj.writeLogInfo(
      "approveIpRiskAcceptance",
      "Risk acceptance data updated successfully",
    );

    return res.status(200).json({
      success: true,
      message: "Risk acceptance data updated successfully",
    });
  } catch (error) {
    loggerObj.writeLogError(
      "approveIpRiskAcceptance",
      error.message || "",
      error.statusCode || "",
      error.stack || "",
    );

    return res.status(500).json({
      error: error.message,
    });
  }
};

exports.approveVulnerabilityRiskAcceptance = async (req, res) => {
  const { data } = req.body;
  let { scannerId } = req.query;
  scannerId = Number(scannerId);

  const errors = [];
  const transaction = await sequelize.transaction();

  try {
    const { rejected = [], approved = [] } = data;

    // ============================
    // HANDLE REJECTED
    // ============================
    for (const item of rejected) {
      const Id = item.Id;
      const VulnerabilityTitle = item.vulnerability; // <-- FIX HERE
      const Feedback = item.Feedback;

      // Step 1: Check in vulnerability title table
      const titleExists = await riskAcceptanceVulnerabilityTitleModel.findOne({
        where: { Name: VulnerabilityTitle },
        transaction,
      });

      if (!titleExists) {
        errors.push(`Title not found: ${VulnerabilityTitle}`);
        continue;
      }

      // Step 2: Check in upload record
      const uploadRecord = await riskAcceptanceUploads.findOne({
        where: { Id },
        transaction,
      });

      if (!uploadRecord) {
        errors.push(`Upload record not found for ID: ${Id}`);
        continue;
      }

      await riskAcceptanceUploads.update(
        {
          IsConsidered: 1,
          IsRejected: 1,
          Feedback: Feedback,
          Status: "Rejected",
        },
        {
          where: {
            Id,
            IsConsidered: 0,
          },
        },
      );
    }

    // ============================
    // HANDLE APPROVED
    // ============================
    for (const item of approved) {
      const { Id, UserId, VulnerabilityTitle, Reason, StartDate, EndDate } =
        item;

      // Step 1: Check in vulnerability title table
      const titleExists = await riskAcceptanceVulnerabilityTitleModel.findOne({
        where: { Name: VulnerabilityTitle },
        transaction,
      });

      if (!titleExists) {
        errors.push(`Title not found: ${VulnerabilityTitle}`);
        continue;
      }

      // Step 2: Check in upload record
      const uploadRecord = await riskAcceptanceUploads.findOne({
        where: { Id },
        transaction,
      });

      if (!uploadRecord) {
        errors.push(`Upload record not found for ID: ${Id}`);
        continue;
      }

      const CpmAssetId = uploadRecord.CpmAssetId;

      // Step 3: Update upload record for approval
      await riskAcceptanceUploads.update(
        {
          IsConsidered: 1,
          IsApproved: 1,
          Status: "Approved",
        },
        { where: { Id }, transaction },
      );

      // Step 4: Update asset_adversarial_risk table
      const [updateCount] = await assetAdversarialModel.update(
        {
          IsException: 1,
          VulnerabilityRiskAcceptanceUserId: UserId,
          VulnerabilityStartDate: StartDate || null,
          VulnerabilityExpiryDate: EndDate || null,
          VulnerabilityRiskAcceptanceCreationDate: new Date(),
          VulnerabilityRiskAcceptanceReason: Reason || "",
          VulnerabilityRiskAcceptanceScannerId: scannerId,
        },
        {
          where: {
            Name: VulnerabilityTitle,
            ScannerId: scannerId,
            CpmAssetId: CpmAssetId,
          },
          transaction,
        },
      );

      if (updateCount === 0) {
        errors.push(
          `No matching asset record found for Asset: ${CpmAssetId}, Title: ${VulnerabilityTitle}`,
        );
      }
    }

    // ============================
    // FINALIZE
    // ============================
    if (errors.length > 0) {
      await transaction.rollback();
      return res.status(400).json({ errors });
    }

    await transaction.commit();

    return res.status(200).json({
      success: true,
      message: "Risk acceptance processed successfully.",
    });
  } catch (err) {
    await transaction.rollback();
    return res.status(500).json({
      error: err.message,
    });
  }
};

exports.getApprovedIpList = async (req, res, next) => {
  let { zoneId, scannerId } = req.query;
  let replacements = { zoneId: zoneId, scannerId: scannerId };
  var pageNumber = req.query.pageNumber,
    pageSize = req.query.pageSize;
  var paginationData = await paginationFunc(pageNumber, pageSize);
  let limit = parseInt(paginationData.limit);
  let offset = parseInt(paginationData.offset);
  replacements.limit = limit;
  replacements.offset = offset;
  let whereCondition = `WHERE  VulnerabilityTitle IS NULL AND isApproved = 1`;
  if (zoneId) {
    whereCondition += ` AND am.ZoneId=:zoneId`;
  }
  if (scannerId) {
    whereCondition += ` AND ru.ScannerId=:scannerId`;
  }
  try {
    let query = `
            SELECT 
                ru.Id,
                ru.UserId ,
                am.IpAddress, 
                ru.Status,
                ru.StartDate, 
                ru.ExpiryDate, 
                ru.Reason 
            FROM ${riskAcceptanceUploadTable} ru
            INNER JOIN ${assetMaster} am ON ru.CpmAssetId = am.CpmAssetId 
            ${whereCondition}
            LIMIT :limit OFFSET :offset;
        `;
    const ipList = await sequelize.query(query, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    // Query to get the total count
    let countQuery = `
            SELECT COUNT(*) AS totalCount 
            FROM ${riskAcceptanceUploadTable} ru
            INNER JOIN ${assetMaster} am ON ru.CpmAssetId = am.CpmAssetId 
            ${whereCondition}
        `;
    const countResult = await sequelize.query(countQuery, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });
    const totalCount = countResult[0].totalCount;

    if (ipList) {
      res.status(200).json({
        message: "success",
        result: ipList,
        payloadCount: ipList.length,
        totalCount: totalCount,
      });
    } else {
      res.status(500).json({ message: "error" });
    }
  } catch (error) {
    //console.log("Error in getIpList:", error);
    const errorMessage = error.message || "";
    const errorStatusCode = error.statusCode || "";
    const errorStack = error.stack || "";

    // Write error in log file
    loggerObj.writeLogError(
      "getApprovedIpList",
      errorMessage,
      errorStatusCode,
      errorStack,
    );
    return res.status(500).json({ error: errorMessage });
  }
};

exports.getApprovedVulnerabilityList = async (req, res, next) => {
  var pageNumber = req.query.pageNumber,
    pageSize = req.query.pageSize;
  var paginationData = await paginationFunc(pageNumber, pageSize);
  let { zoneId, scannerId } = req.query;
  let replacements = { zoneId: zoneId, scannerId: scannerId };
  let limit = parseInt(paginationData.limit);
  let offset = parseInt(paginationData.offset);
  replacements.limit = limit;
  replacements.offset = offset;
  let whereCondition = `WHERE  VulnerabilityTitle IS NOT NULL AND isApproved = 1`;
  if (zoneId) {
    whereCondition += ` AND am.ZoneId = :zoneId`;
  }
  if (scannerId) {
    whereCondition += ` AND ru.ScannerId = :scannerId`;
  }
  try {
    let query = `
            SELECT 
                ru.Id,
                ru.UserId ,
                am.IpAddress, 
                ru.VulnerabilityTitle,
                ru.Status,
                ru.StartDate, 
                ru.ExpiryDate, 
                ru.Reason 
            FROM ${riskAcceptanceUploadTable} ru
            INNER JOIN ${assetMaster} am ON ru.CpmAssetId = am.CpmAssetId 
            ${whereCondition}
            LIMIT :limit OFFSET :offset;
        `;
    const ipList = await sequelize.query(query, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    // Query to get the total count
    let countQuery = `
            SELECT COUNT(*) AS totalCount 
            FROM ${riskAcceptanceUploadTable}  ru
            INNER JOIN ${assetMaster} am ON ru.CpmAssetId = am.CpmAssetId
            ${whereCondition}
        `;
    const countResult = await sequelize.query(countQuery, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });
    const totalCount = countResult[0].totalCount;

    if (ipList) {
      res.status(200).json({
        message: "success",
        result: ipList,
        payloadCount: ipList.length,
        totalCount: totalCount,
      });
    } else {
      res.status(500).json({ message: "error" });
    }
  } catch (error) {
    //console.log("Error in getApprovedVulnerabilityList:", error);
    const errorMessage = error.message || "";
    const errorStatusCode = error.statusCode || "";
    const errorStack = error.stack || "";

    // Write error in log file
    loggerObj.writeLogError(
      "getApprovedVulnerabilityList",
      errorMessage,
      errorStatusCode,
      errorStack,
    );
    return res.status(500).json({ error: errorMessage });
  }
};

exports.getIpList = async (req, res, next) => {
  try {
    let { pageNumber, pageSize, zoneId, scannerId } = req.query;

    const paginationData = await paginationFunc(pageNumber, pageSize);
    const limit = parseInt(paginationData.limit);
    const offset = parseInt(paginationData.offset);

    let replacements = {
      zoneId,
      scannerId,
      limit,
      offset,
    };

    let whereCondition = `WHERE raur.VulnerabilityTitle IS NULL AND IsConsidered = 0`;

    if (zoneId) {
      whereCondition += ` AND amm.ZoneId = :zoneId`;
    }

    if (scannerId) {
      whereCondition += ` AND aar.ScannerId = :scannerId`;
    }

    let query = `
      SELECT DISTINCT
        raur.Id,
        amm.IpAddress,
        raur.VulnerabilityTitle,
        raur.StartDate,
        raur.ExpiryDate,
        raur.Reason
      FROM risk_acceptance_upload_record raur
      INNER JOIN asset_master_main amm
        ON amm.CpmAssetId = raur.CpmAssetId
      INNER JOIN asset_adversarial_risk aar
        ON aar.CpmAssetId = raur.CpmAssetId
      ${whereCondition}
      LIMIT :limit OFFSET :offset;
    `;

    const ipList = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    let countQuery = `
      SELECT COUNT(DISTINCT amm.IpAddress) AS totalCount
      FROM risk_acceptance_upload_record raur
      INNER JOIN asset_master_main amm
        ON amm.CpmAssetId = raur.CpmAssetId
      INNER JOIN asset_adversarial_risk aar
        ON aar.CpmAssetId = raur.CpmAssetId
      ${whereCondition};
    `;

    const countResult = await sequelize.query(countQuery, {
      replacements,
      type: QueryTypes.SELECT,
    });

    const totalCount = countResult[0]?.totalCount || 0;

    return res.status(200).json({
      message: "success",
      result: ipList,
      payloadCount: ipList.length,
      totalCount: totalCount,
    });
  } catch (error) {
    const errorMessage = error.message || "";
    const errorStatusCode = error.statusCode || "";
    const errorStack = error.stack || "";

    loggerObj.writeLogError(
      "getIpList",
      errorMessage,
      errorStatusCode,
      errorStack,
    );

    return res.status(500).json({ error: errorMessage });
  }
};

exports.getIpListById = async (req, res, next) => {
  let { userid, status, zoneId, scannerId } = req.query;

  let replacements = { zoneId: zoneId, scannerId: scannerId };

  // if (userid) {
  //   userid = userid.toString();
  //   replacements.userid = userid;
  // }

  if (status) {
    status = status.toString();
    replacements.status = status;
  }

  // if (!userid) {
  //   return res
  //     .status(400)
  //     .json({ message: "error", error: "UserId is required" });
  // }

  var pageNumber = req.query.pageNumber,
    pageSize = req.query.pageSize;
  var paginationData = await paginationFunc(pageNumber, pageSize);

  let limit = parseInt(paginationData.limit);
  let offset = parseInt(paginationData.offset);

  replacements.limit = limit;
  replacements.offset = offset;

  let whereCondition = " WHERE VulnerabilityTitle IS NULL ";
  // whereCondition += ` AND UserId = :userid`;

  if (status) {
    whereCondition += ` AND ru.Status = :status`;
  }
  if (zoneId) {
    whereCondition += ` AND am.ZoneId = :zoneId`;
  }
  if (scannerId) {
    whereCondition += ` AND ru.ScannerId = :scannerId`;
  }

  try {
    let query = `
             SELECT 
                ru.Id,
                ru.CpmAssetId,
                ru.UserId ,
                am.IpAddress, 
                ru.StartDate, 
                ru.ExpiryDate,
                ru.Status ,
                Reason 
            FROM ${riskAcceptanceUploadTable}  ru
            INNER JOIN ${assetMaster} am ON ru.CpmAssetId = am.CpmAssetId
            ${whereCondition}
            LIMIT :limit OFFSET :offset;
        `;
    const ipList = await sequelize.query(query, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    // Query to get the total count
    let countQuery = `
            SELECT COUNT(*) AS totalCount 
            FROM ${riskAcceptanceUploadTable}  ru
            INNER JOIN ${assetMaster} am ON ru.CpmAssetId = am.CpmAssetId
            ${whereCondition};
        `;
    const countResult = await sequelize.query(countQuery, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });
    const totalCount = countResult[0].totalCount;

    if (ipList) {
      res.status(200).json({
        message: "success",
        result: ipList,
        payloadCount: ipList.length,
        totalCount: totalCount,
      });
    } else {
      res.status(500).json({ message: "error" });
    }
  } catch (error) {
    //console.log("Error in getIpListById:", error);
    const errorMessage = error.message || "";
    const errorStatusCode = error.statusCode || "";
    const errorStack = error.stack || "";

    // Write error in log file
    loggerObj.writeLogError(
      "getIpListById",
      errorMessage,
      errorStatusCode,
      errorStack,
    );
    return res.status(500).json({ error: errorMessage });
  }
};

exports.getVulnerabilityList = async (req, res, next) => {
  try {
    let { pageNumber, pageSize, zoneId, scannerId } = req.query;

    const paginationData = await paginationFunc(pageNumber, pageSize);
    const limit = parseInt(paginationData.limit);
    const offset = parseInt(paginationData.offset);

    let replacements = {
      zoneId,
      scannerId,
      limit,
      offset,
    };

    let whereCondition = `
      WHERE raur.VulnerabilityTitle IS NOT NULL
      AND raur.VulnerabilityTitle != '' AND IsConsidered = 0
    `;

    if (zoneId) {
      whereCondition += ` AND amm.ZoneId = :zoneId`;
    }

    if (scannerId) {
      whereCondition += ` AND aar.ScannerId = :scannerId`;
    }

    let countQuery = `
      SELECT COUNT(DISTINCT raur.Id) AS totalCount
      FROM risk_acceptance_upload_record raur
      INNER JOIN asset_master_main amm
        ON amm.CpmAssetId = raur.CpmAssetId
      INNER JOIN asset_adversarial_risk aar
        ON aar.CpmAssetId = raur.CpmAssetId
      ${whereCondition};
    `;

    const countResult = await sequelize.query(countQuery, {
      replacements,
      type: QueryTypes.SELECT,
    });

    const totalCount = countResult[0]?.totalCount || 0;

    let query = `
      SELECT DISTINCT
        raur.Id,
        raur.CpmAssetId,
        amm.IpAddress,
        raur.VulnerabilityTitle,
        raur.StartDate,
        raur.ExpiryDate,
        raur.Reason
      FROM risk_acceptance_upload_record raur
      INNER JOIN asset_master_main amm
        ON amm.CpmAssetId = raur.CpmAssetId
      INNER JOIN asset_adversarial_risk aar
        ON aar.CpmAssetId = raur.CpmAssetId
      ${whereCondition}
      ORDER BY raur.StartDate DESC
      LIMIT :limit OFFSET :offset;
    `;

    const result = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    return res.status(200).json({
      message: "success",
      result: result,
      payloadCount: result.length,
      totalCount: totalCount,
    });
  } catch (error) {
    const errorMessage = error.message || "";
    const errorStatusCode = error.statusCode || "";
    const errorStack = error.stack || "";

    loggerObj.writeLogError(
      "getVulnerabilityList",
      errorMessage,
      errorStatusCode,
      errorStack,
    );

    return res.status(500).json({ error: errorMessage });
  }
};

exports.getVulnerabilityListById = async (req, res, next) => {
  let { userid, status, zoneId, scannerId } = req.query;

  let replacements = { zoneId: zoneId, scannerId: scannerId };

  // if (userid) {
  //   userid = userid.toString();
  //   replacements.userid = userid;
  // }

  if (status) {
    status = status.toString();
    replacements.status = status;
  }
  // Check if userid is provided
  // if (!userid) {
  //   return res
  //     .status(400)
  //     .json({ message: "error", error: "UserId is required" });
  // }

  var pageNumber = req.query.pageNumber,
    pageSize = req.query.pageSize;
  var paginationData = await paginationFunc(pageNumber, pageSize);

  let limit = parseInt(paginationData.limit);
  let offset = parseInt(paginationData.offset);
  replacements.limit = limit;
  replacements.offset = offset;

  let whereCondition = " WHERE VulnerabilityTitle IS NOT NULL ";
  // whereCondition += ` AND UserId = :userid`;

  if (status) {
    whereCondition += ` AND ru.Status = :status`;
  }
  if (zoneId) {
    whereCondition += ` AND am.ZoneId = :zoneId`;
  }
  if (scannerId) {
    whereCondition += ` AND ru.ScannerId = :scannerId`;
  }
  try {
    // Query to get the total count
    let countQuery = `
            SELECT COUNT(*) AS totalCount 
            FROM ${riskAcceptanceUploadTable}  ru
            INNER JOIN ${assetMaster} am ON ru.CpmAssetId = am.CpmAssetId
            ${whereCondition} ;
        `;
    const countResult = await sequelize.query(countQuery, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });
    const totalCount = countResult[0].totalCount;

    // Query to get the vulnerability list with pagination
    let query = `
           SELECT 
                ru.Id,
                ru.CpmAssetId,
                ru.UserId ,
                am.IpAddress, 
                ru.VulnerabilityTitle,
                ru.StartDate, 
                ru.ExpiryDate, 
                ru.Status,
                Reason 
            FROM ${riskAcceptanceUploadTable}  ru
            INNER JOIN ${assetMaster} am ON ru.CpmAssetId = am.CpmAssetId
            ${whereCondition}
            LIMIT :limit OFFSET :offset;
        `;

    const obj = await sequelize.query(query, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    if (obj) {
      res.status(200).json({
        message: "success",
        result: obj,
        payloadCount: obj.length,
        totalCount: totalCount,
      });
    } else {
      res.status(500).json({ message: "error" });
    }
  } catch (error) {
    //console.log("Error in getVulnerabilityList:", error);
    const errorMessage = error.message || "";
    const errorStatusCode = error.statusCode || "";
    const errorStack = error.stack || "";

    // Write error in log file
    loggerObj.writeLogError(
      "getVulnerabilityList",
      errorMessage,
      errorStatusCode,
      errorStack,
    );
    return res.status(500).json({ error: errorMessage });
  }
};

exports.addListRiskAcceptanceIP = async (req, res, next) => {
  let { zoneId, scannerId } = req.query;
  let replacements = { zoneId: zoneId, scannerId: scannerId };
  try {
    if (req.errorMsg && req.errorMsg !== "") {
      return res.status(400).json({ message: "error", error: req.errorMsg });
    }

    const records = req.body.records;

    if (!records || !Array.isArray(records)) {
      return res
        .status(400)
        .json({ message: "error", error: "Records should be an array" });
    }

    const currentDate = new Date();

    const bulkUploadData = await Promise.all(
      records.map(async (record) => {
        const { userId, ipAddress, startDate, endDate, reason } = record;

        if (!ipAddress) {
          throw new Error("Invalid or missing IP Address");
        } else if (!userId) {
          throw new Error("Invalid or missing User ID");
        } else if (!startDate) {
          throw new Error("Invalid or missing Start Date");
        } else if (!endDate) {
          throw new Error("Invalid or missing Expiry Date");
        } else if (!reason) {
          throw new Error("Invalid or missing Reason");
        }

        // Convert startDate and endDate to Date objects
        const start = new Date(startDate);
        const end = new Date(endDate);

        if (isNaN(start) || isNaN(end)) {
          throw new Error("Invalid date format");
        }

        const asset = await sequelize.query(
          `SELECT ah.CpmAssetId FROM ${scannerResult} AS ah 
          INNER JOIN ${assetMaster} am ON am.CpmAssetId = ah.CpmAssetId
          WHERE ah.IpAddress = :ipAddress AND am.ZoneId = :zoneId LIMIT 1`,
          {
            type: sequelize.QueryTypes.SELECT,
            replacements: { ipAddress, zoneId },
          },
        );

        if (!asset || asset.length === 0) {
          throw new Error(
            `No matching asset found for IP: ${ipAddress} and Zone ID: ${zoneId}`,
          );
        }

        const CpmAssetId = asset[0].CpmAssetId;
        //console.log(CpmAssetId)
        // if (!Number.isInteger(CpmAssetId)) {
        //   throw new Error("Invalid CpmAssetId");
        // }
        return {
          ScannerId: scannerId,
          UserId: userId,
          CpmAssetId: CpmAssetId,
          IpAddress: ipAddress,
          IpExpiryDate: end,
          Reason: reason,
          StartDate: start,
          CreatedDate: currentDate,
          UpdatedDate: currentDate,
          IsActive: true,
        };
      }),
    );

    await riskAcceptanceUploads.bulkCreate(
      bulkUploadData.map((item) => ({
        ScannerId: item.ScannerId,
        UserId: parseInt(item.UserId, 10),
        CpmAssetId: item.CpmAssetId,
        ExpiryDate: item.IpExpiryDate,
        StartDate: item.StartDate,
        Reason: item.Reason,
        Status: "Pending",
      })),
    );

    const ipAddresses = bulkUploadData.map((item) => item.IpAddress);

    // Send response with status
    res.status(200).json({
      Status: "The IPs have been updated successfully",
      ipAddresses: ipAddresses,
    });
  } catch (error) {
    //console.log("error is:" + error);
    const errorMessage = error.message || "";
    const errorStatusCode = error.statusCode || "";
    const errorStack = error.stack || "";

    // Write error in log file
    loggerObj.writeLogError(
      "addRiskAcceptanceIP",
      errorMessage,
      errorStatusCode,
      errorStack,
    );
    return res.status(500).json({ error: errorMessage });
  }
};

exports.addListRiskAcceptanceByTitle = async (req, res, next) => {
  let { zoneId, scannerId } = req.query;
  let replacements = { zoneId: zoneId, scannerId: scannerId };
  try {
    if (req.errorMsg && req.errorMsg !== "") {
      return res.status(400).json({ message: "error", error: req.errorMsg });
    }

    const records = req.body.records;

    if (!records || !Array.isArray(records)) {
      return res
        .status(400)
        .json({ message: "error", error: "Records should be an array" });
    }

    const currentDate = new Date();

    // Process records and handle data for each record
    const bulkUploadData = await Promise.all(
      records.map(async (record) => {
        const {
          userId,
          vulnerabilityTitle,
          ipAddress,
          startDate,
          endDate,
          reason,
        } = record;

        // Validation
        if (!vulnerabilityTitle) {
          throw new Error("Invalid or missing Vulnerability Title");
        } else if (!ipAddress) {
          throw new Error("Invalid or missing IP Address");
        } else if (!userId) {
          throw new Error("Invalid or missing User ID");
        } else if (!startDate) {
          throw new Error("Invalid or missing Start Date");
        } else if (!endDate) {
          throw new Error("Invalid or missing Expiry Date");
        } else if (!reason) {
          throw new Error("Invalid or missing Reason");
        }

        const start = new Date(startDate);
        const end = new Date(endDate);

        if (end < start) {
          throw new Error("Expiry date must not before the start date");
        }

        if (isNaN(start) || isNaN(end)) {
          throw new Error("Invalid date format");
        }

        const asset = await sequelize.query(
          `SELECT ah.CpmAssetId FROM ${scannerResult} AS ah 
          INNER JOIN ${assetMaster} am ON am.CpmAssetId = ah.CpmAssetId
          WHERE ah.IpAddress = :ipAddress AND am.ZoneId = :zoneId LIMIT 1`,
          {
            type: sequelize.QueryTypes.SELECT,
            replacements: { ipAddress, zoneId },
          },
        );

        if (!asset || asset.length === 0) {
          throw new Error(
            `No matching asset found for IP: ${ipAddress} and Zone ID: ${zoneId}`,
          );
        }

        const CpmAssetId = asset[0].CpmAssetId;
        //console.log("CpmAssetId:", CpmAssetId);
        const sanitizedVulnerabilityTitle = vulnerabilityTitle.trim();

        // if (!Number.isInteger(CpmAssetId)) {
        //   throw new Error("Invalid CpmAssetId");
        // }

        const ipAddressArray = ipAddress.split(",").map((ip) => ip.trim());

        return ipAddressArray.map((ipAddress) => ({
          ScannerId: scannerId,
          UserId: userId,
          CpmAssetId: CpmAssetId,
          VulnerabilityTitle: sanitizedVulnerabilityTitle,
          IpAddress: ipAddress,
          ExpiryDate: end,
          Reason: reason,
          StartDate: start,
          Status: "Pending",
          CreatedDate: currentDate,
          UpdatedDate: currentDate,
          IsActive: true,
        }));
      }),
    );

    const flattenedBulkUploadData = bulkUploadData.flat();

    const vulnerabilityTitleData = flattenedBulkUploadData.map((item) => ({
      ScannerId: item.ScannerId,
      Name: item.VulnerabilityTitle,
      StartDate: item.StartDate,
      ExpiryDate: item.ExpiryDate,
      Reason: item.Reason,
      UserId: item.UserId,
      CpmAssetId: item.CpmAssetId,
      CreatedDate: currentDate,
      UpdatedDate: currentDate,
      IsActive: true,
    }));

    await riskAcceptanceUploads.bulkCreate(flattenedBulkUploadData, {
      fields: [
        "ScannerId",
        "UserId",
        "CpmAssetId",
        "VulnerabilityTitle",
        "ExpiryDate",
        "StartDate",
        "Reason",
        "Status",
        "CreatedDate",
        "UpdatedDate",
        "IsActive",
      ],
    });

    await riskAcceptanceVulnerabilityTitleModel.bulkCreate(
      vulnerabilityTitleData,
      {
        fields: [
          "ScannerId",
          "Name",
          "StartDate",
          "ExpiryDate",
          "Reason",
          "UserId",
          "CpmAssetId",
          "CreatedDate",
          "UpdatedDate",
          "IsActive",
        ],
      },
    );

    const ipAddresses = flattenedBulkUploadData.map((item) => item.IpAddress);
    const vulnerabilityTitles = flattenedBulkUploadData.map(
      (item) => item.VulnerabilityTitle,
    );

    // Send response with status
    res.status(200).json({
      Status: "The data have been updated successfully",
      ipAddresses: ipAddresses,
      vulnerabilityTitles: vulnerabilityTitles,
    });
  } catch (error) {
    //console.log("Error:", error);
    const errorMessage = error.message || "";
    const errorStack = error.stack || "";

    // Write error in log file
    loggerObj.writeLogError(
      "addListRiskAcceptanceByTitle",
      errorMessage,
      error.statusCode || "",
      errorStack,
    );
    return res.status(500).json({ error: errorMessage });
  }
};

exports.getRiskAcceptanceDetailsVulneravilityTitle = async (req, res, next) => {
  let { pageNumber, pageSize, IpAddress, title, userId, zoneId, scannerId } =
    req.query;
  let paginationData = await paginationFunc(pageNumber, pageSize);

  let replacements = { zoneId: zoneId, scannerId: scannerId };

  let limit = parseInt(paginationData.limit);
  let offset = parseInt(paginationData.offset);

  replacements.limit = limit;
  replacements.offset = offset;

  try {
    let whereCondition = `Where vt.IsActive = 1`;
    if (IpAddress) {
      IpAddress = IpAddress.toString();
      whereCondition += ` AND am.HostIP = :IpAddress`;
      replacements.IpAddress = IpAddress;
    }

    if (title) {
      title = title.toString();
      whereCondition += ` AND VulnerabilityTitle = :title`;
      replacements.title = title;
    }
    if (userId) {
      userId = userId.toString();
      whereCondition += ` AND userId = :userId`;
      replacements.userId = userId;
    }
    if (zoneId) {
      whereCondition += ` AND am.ZoneId = :zoneId`;
    }
    if (scannerId) {
      whereCondition += ` AND vt.ScannerId = :scannerId`;
    }

    let countQuery = `SELECT COUNT(1) AS totalCount
                      FROM ${riskAcceptanceVulnerabilityTitle} vt
                      INNER JOIN ${assetMaster} am ON am.CpmAssetId = vt.AssetFkId
                      ${whereCondition}`;

    let countResult = await sequelize.query(countQuery, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    // Data query
    let dataQuery = `SELECT *
                     FROM ${riskAcceptanceVulnerabilityTitle} vt
                     INNER JOIN ${assetMaster} am ON am.CpmAssetId = vt.AssetFkId
                    ${whereCondition} 
                     LIMIT :limit OFFSET :offset`;

    let dataResult = await sequelize.query(dataQuery, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    let payloadCount = dataResult.length;

    return res.status(200).json({
      success: payloadCount > 0 ? "True" : "False",
      payload: dataResult,
      payloadCount,
      totalCount: countResult[0].totalCount,
    });
  } catch (error) {
    //console.log("Error in getRiskAcceptanceDetailsVulneravilityTitle:", error);
    let errorMessage = error.message || "";
    let errorStatusCode = error.statusCode || "";
    let errorStack = error.stack || "";

    // Write error in log file
    loggerObj.writeLogError(
      "getRiskAcceptanceDetailsVulneravilityTitle",
      errorMessage,
      errorStatusCode,
      errorStack,
    );

    return res.status(500).json({ error: errorMessage });
  }
};

exports.getRiskAcceptanceUploadedRecordsVulnerabilityTitle = async (
  req,
  res,
  next,
) => {
  try {
    let { filename, zoneId, scannerId, pageNumber, pageSize } = req.query;
    let paginationData = await paginationFunc(pageNumber, pageSize);

    let replacements = { zoneId: zoneId, scannerId: scannerId };
    let limit = parseInt(paginationData.limit);
    let offset = parseInt(paginationData.offset);

    replacements.limit = limit;
    replacements.offset = offset;

    if (filename) {
      filename = filename.toString();
      replacements.filename = filename;
    }

    let whereCondition = `WHERE filename = :filename`;
    if (zoneId) {
      whereCondition += ` AND am.ZoneId = :zoneId`;
    }
    if (scannerId) {
      whereCondition += ` AND ru.ScannerId = :scannerId`;
    }

    let countQuery = `SELECT COUNT(1) as totalCount
                        FROM ${riskAcceptanceUploadTable} ru
                        INNER JOIN ${assetMaster} am ON am.CpmAssetId = ru.AssetFkId
                        ${whereCondition}`;
    let countResult = await sequelize.query(countQuery, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    // Data query
    let dataQuery = `SELECT *
                       FROM ${riskAcceptanceUploadTable} ru
                       INNER JOIN ${assetMaster} am ON am.CpmAssetId = ru.AssetFkId
                       ${whereCondition}
                       LIMIT :limit OFFSET :offset`;
    let dataResult = await sequelize.query(dataQuery, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    let payloadCount = dataResult.length;

    return res.status(200).json({
      success: payloadCount > 0 ? "True" : "False",
      payload: dataResult,
      payloadCount,
      riskAcceptanceCount: [{ Count: countResult[0].totalCount }],
    });
  } catch (error) {
    /*console.log(
      "Error in getRiskAcceptanceUploadedRecordsVulnerabilityTitle:",
      error
    );*/
    let errorMessage = error.message || "";
    let errorStatusCode = error.statusCode || "";
    let errorStack = error.stack || "";

    // Write error in log file
    loggerObj.writeLogError(
      "getRiskAcceptanceUploadedRecordsVulnerabilityTitle",
      errorMessage,
      errorStatusCode,
      errorStack,
    );

    return res.status(500).json({ error: errorMessage });
  }
};

exports.getRiskAcceptanceUploadedRecordsIP = async (req, res, next) => {
  try {
    let { filename, zoneId, scannerId, pageNumber, pageSize } = req.query;
    let replacements = { zoneId: zoneId, scannerId: scannerId };
    let paginationData = await paginationFunc(pageNumber, pageSize);

    let limit = parseInt(paginationData.limit);
    let offset = parseInt(paginationData.offset);
    replacements.limit = limit;
    replacements.offset = offset;

    if (filename) {
      filename = filename.toString();
      replacements.filename = filename;
    }

    let whereCondition = `WHERE filename= :filename`;
    if (zoneId) {
      whereCondition += ` AND am.ZoneId = :zoneId`;
    }
    if (scannerId) {
      whereCondition += ` AND ru.ScannerId = :zoneId`;
    }

    let countQuery = `SELECT COUNT(1) as totalCount
                        FROM ${riskAcceptanceUploadTable} ru
                        INNER JOIN ${assetMaster} am ON am.CpmAssetId = ru.AssetFkId
                        ${whereCondition}`;
    let countResult = await sequelize.query(countQuery, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    // Data query
    let dataQuery = `SELECT *
                       FROM ${riskAcceptanceUploadTable} ru
                       INNER JOIN ${assetMaster} am ON am.CpmAssetId = ru.AssetFkId
                       ${whereCondition}
                       LIMIT :limit OFFSET :offset`;
    let dataResult = await sequelize.query(dataQuery, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    let payloadCount = dataResult.length;

    return res.status(200).json({
      success: payloadCount > 0 ? "True" : "False",
      payload: dataResult,
      payloadCount,
      riskAcceptanceCount: [{ Count: countResult[0].totalCount }],
    });
  } catch (error) {
    console.log("Error in getRiskAcceptanceUploadedRecordsIP:", error);
    let errorMessage = error.message || "";
    let errorStatusCode = error.statusCode || "";
    let errorStack = error.stack || "";

    // Write error in log file
    loggerObj.writeLogError(
      "getRiskAcceptanceUploadedRecordsIP",
      errorMessage,
      errorStatusCode,
      errorStack,
    );

    return res.status(500).json({ error: errorMessage });
  }
};
