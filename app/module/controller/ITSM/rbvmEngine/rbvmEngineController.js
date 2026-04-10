const dbAliases = require("../../../../config/tableAlias.js");
const loggerObj = require("../../../../core/logger.js");
const Sequelize = require('sequelize');
const { object, result } = require("underscore");
const Op = Sequelize.Op;
const { QueryTypes } = require('sequelize');
const sequelizeDb = require("../../../../core/mysql-db.js");
const { key } = require("nconf");
const axios = require("axios");
const ManageTicket = require("../../../models/manageTicketRecords.js");
const ManageTicketEmailNotification = require("../../../models/manageTicketEmailNotifyRecords.js");
const moment = require('moment');


/*add details */
exports.addAllRequest = async (req, res, next) => {
    try {
        let count = 500;
        let apiURL = `http://localhost:${process.env.NODE_PORT}/ITSM/ManageEngine/getrequestsdata/${count}`;
        let apiToken = "Bearer " + req.token;
        //console.log("apiToken", apiToken);
        let result = await axios.get(apiURL, {
            headers: {
                'Authorization': apiToken
            }
        });
        let data = result.data;
        let list = data.result;
        if(list!=null){var sanitizedList = list;}
        for (let x in sanitizedList) {
            let requestData = await this.getRequestData(sanitizedList[x]);
            if (requestData.ticket && requestData.ticket.ManageEngineId) {
                let engineId = requestData.ticket.ManageEngineId;
                let obj = await ManageTicket.findOne({
                    where: { 
                        ManageEngineId: { [Op.eq]: engineId },
                        IsActive: 1 
                    }
                });
                if (!obj) {
                    //Sequlize insert query
                    let manageTicketObj = await ManageTicket.create(requestData.ticket);
                    let manageTicketId = manageTicketObj.Id;

                    let emailReq = requestData.emailNotificationReq;
                    let arr = emailReq.emailNotificationArr;
                    for (let i = 0; i < arr.length; i++) {
                        let notifyReq = {
                            "ManageTicketId": manageTicketId,
                            "EmailId": arr[i],
                            "ManageEngineId": emailReq.ManageEngineId
                        }
                        await ManageTicketEmailNotification.create(notifyReq);
                    }
                }
            }
        }
        //Write api info in log file
        loggerObj.writeLogInfo('addRequest', 'Records added successfully');
        return res.status(201).json({ message: 'Records added successfully' });
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        //write error in log file
        loggerObj.writeLogError(
            "getVulnerabilityCount",
            errorMessage,
            errorStatusCode,
            errorStack
        );
        return res.status(500).json({
            error: error.message ? error.message : "",
        });
    }
};

exports.updateAllRequest = async (req, res, next) => {
    //console.log("here");
    try {
        let count = 500;
        let apiURL = `http://localhost:3000/ITSM/ManageEngine/getrequestsdata/${count}`;
        let apiToken = "Bearer " + req.token;
        console.log("apiToken", apiToken);
        let result = await axios.get(apiURL, {
            headers: {
                'Authorization': apiToken
            }
        });
        let data = result.data;
        let list = data.result;
        for (let x in list) {
            let requestData = await this.getRequestData(list[x]);
            let engineId = requestData.ticket.ManageEngineId;
            let obj = await ManageTicket.findOne({
                where: { 
                    ManageEngineId: { [Op.eq]: engineId },
                    IsActive: 1 
                }
            });
            //Insert
            if (!obj) {
                //Sequlize insert query
                let manageTicketObj = await ManageTicket.create(requestData.ticket);
                let manageTicketId = manageTicketObj.Id;

                let emailReq = requestData.emailNotificationReq;
                let arr = emailReq.emailNotificationArr;
                for (let i = 0; i < arr.length; i++) {
                    let notifyReq = {
                        "ManageTicketId": manageTicketId,
                        "EmailId": arr[i],
                        "ManageEngineId": emailReq.ManageEngineId
                    }
                    await ManageTicketEmailNotification.create(notifyReq);
                }
            } else {
                await ManageTicket.update(requestData.ticket, { where: { ManageEngineId: { [Op.eq]: engineId } } });
            }
        }
        //Write api info in log file
        loggerObj.writeLogInfo('updateAllRequest', 'Records updated successfully');
        return res.status(201).json({ message: 'Records updated successfully' });
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        //write error in log file
        loggerObj.writeLogError(
            "updateAllRequest",
            errorMessage,
            errorStatusCode,
            errorStack
        );
        return res.status(500).json({
            error: error.message ? error.message : "",
        });
    }
};


exports.getRequestData = async (record) => {
    try {
        let ticketSampleReq = {};
        let emailNotificationSampleReq = {};

        let subject = record["subject"] ? record["subject"] : "";
        let mode = (record["mode"] && record["mode"]["name"]) ? record["mode"]["name"] : "";
        let manageEngineId = record["id"];
        //console.log("manageEngineId is ", manageEngineId);
        let assignedTime = (record["assigned_time"] && record["assigned_time"]["value"]) ? parseInt(record["assigned_time"]["value"]) : "";
        let createdDate = moment(new Date()).format("YYYY-MM-DD hh:mm:ss");
        if (assignedTime != "") {
            let createdDateOld = new Date(assignedTime);
            createdDate = moment(createdDateOld).format("YYYY-MM-DD hh:mm:ss");
        }

        let groupName = (record["group"] && record["group"]["name"]) ? record["group"]["name"] : "";
        let site = (record["requester"] && record["requester"]["site"]) ? (record["requester"]["site"]["name"] ? record["requester"]["site"]["name"] : "") : "";
        let requesterEmailId = (record["requester"] && record["requester"]["email_id"]) ? record["requester"]["email_id"] : "";
        let emailNotificationArr = record["email_ids_to_notify"] ? record["email_ids_to_notify"] : [];
        let status = record["status"] ? record["status"]["name"] : "";
        let technicianName = (record["technician"] && record["technician"]["name"]) ? record["technician"]["name"] : "";
        let technicianEmail = (record["technician"] && record["technician"]["email_id"]) ? record["technician"]["email_id"] : "";
        let resolution = (record["resolution"] && record["resolution"]["content"]) ? record["resolution"]["content"] : "";
        let requestType = "Incident";
        let description = record["description"] ? record["description"] : "";
        let level = (record["level"] && record["level"]["name"]) ? record["level"]["name"] : "";
        let impact = (record["impact"] && record["impact"]["name"]) ? record["impact"]["name"] : "";
        let impactDetails = record["impact_details"] ? record["impact_details"] : "";
        let urgency = (record["urgency"] && record["urgency"]["name"]) ? record["urgency"]["name"] : "";
        let priority = (record["priority"] && record["priority"]["name"]) ? record["priority"]["name"] : "";
        let category = (record["category"] && record["category"]["name"]) ? record["category"]["name"] : "";
        let respondedTime = (record["responded_time"] && record["responded_time"]["value"]) ? parseInt(record["responded_time"]["value"]) : assignedTime;
        let updatedDate = moment(new Date()).format("YYYY-MM-DD hh:mm:ss");
        if (respondedTime != "") {
            let updatedDateOld = new Date(respondedTime);
            updatedDate = moment(updatedDateOld).format("YYYY-MM-DD hh:mm:ss");
            //console.log("updatedDate is", updatedDate);
        }

        ticketSampleReq = {
            "Subject": subject,
            "Mode": mode,
            "ManageEngineId": manageEngineId,
            "Group": groupName,
            "Site": site,
            "Requester": requesterEmailId,
            "Status": status,
            "TechnicianName": technicianName,
            "Technician": technicianEmail,
            "Resolution": resolution,
            "RequestType": requestType,
            "Description": description,
            "Level": level,
            "Impact": impact,
            "ImpactDetails": impactDetails,
            "Urgency": urgency,
            "Priority": priority,
            "Category": category,
            "CreatedDate": createdDate,
            "UpdatedDate": updatedDate
        }

        emailNotificationSampleReq = {
            "ManageEngineId": manageEngineId,
            "emailNotificationArr": emailNotificationArr,
        }

        return {
            "ticket": ticketSampleReq,
            "emailNotificationReq": emailNotificationSampleReq
        }
    } catch (error) {
        //console.log("error is", error);
    }
}

const validateRequestData = (data) => {
    const requiredFields = ['ManageEngineId', 'RequestType', 'Subject', 'Description', 'Status', 'Mode', 'Level', 'Impact', 'Urgency', 'Priority', 'Requester', 'Site', 'Group', 'Technician', 'Category', 'CreatedDate', 'UpdatedDate'];

    for (const field of requiredFields) {
        if (!data[field]) {
            throw new Error(`Missing required field: ${field}`);
        }
    }
};

// Function to store request data in the database
exports.storeRequestData = async (record) => {
    try {
        let requestData = await this.getRequestData(record);
        if (requestData.ticket && requestData.ticket.ManageEngineId) {
            let engineId = requestData.ticket.ManageEngineId;
            let obj = await ManageTicket.findOne({ where: { ManageEngineId: engineId, 'IsActive': 1 } });
            if (!obj) {
                //Sequlize insert query
                let manageTicketObj = await ManageTicket.create(requestData.ticket);
                let manageTicketId = manageTicketObj.dataValues.Id;

                let emailReq = requestData.emailNotificationReq;
                //console.log("email req is", emailReq);
                let arr = emailReq.emailNotificationArr;
                //console.log("array is", arr);
                for (let i = 0; i < arr.length; i++) {
                    let notifyReq = {
                        "ManageTicketId": manageTicketId,
                        "EmailId": arr[i],
                        "ManageEngineId": emailReq.ManageEngineId
                    }
                    //console.log("notify req is", notifyReq);
                    let manageEmailObj = await ManageTicketEmailNotification.create(notifyReq);
                }
                if (manageTicketObj) {
                    return true;
                } else {
                    return false;
                }
            }
        }
        return true;
    } catch (error) {
        throw new Error(`Error storing request data: ${error.message}`);
    }
};



// Fetch open requests by mode

