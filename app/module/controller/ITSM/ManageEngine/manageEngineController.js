const constant = require("../../../../config/constant.js");
const loggerObj = require("../../../../core/logger.js");
const {sendTicketCreatedEmail} = require("../../../../helper/sendMail.js")
const {sendTicketApprovedEmail} = require("../../../../helper/sendMail.js")
const {sendTicketAssignedToTechnicianEmail} = require("../../../../helper/sendMail.js")
const {sendTicketRejectedEmail} = require("../../../../helper/sendMail.js")
process.env["NODE_TLS_REJECT_UNAUTHORIZED"] = 0
const { storeRequestData } = require('../rbvmEngine/rbvmEngineController.js');
//const { notifyTechnician } = require('../../../../helper/engineEmail.js');
const axios = require('axios');
const moment = require('moment');
const manageEngineAPI = "https://itsd.sailife.com/api/v3/"
const requestsAPI = "https://sdpondemand.manageengine.in/app/itdesk/api/v3/requests/"
const assetsAPI = "https://sdpondemand.manageengine.in/app/itdesk/api/v3/assets/"
var presentTime = new Date();
var lastTokenCreationTime = new Date();
var initializeToken = true
var access_token = ""
//const emailController = require("../../../../helper/escalationEmail.js")
const sequelizeDb = require("../../../../core/mysql-db.js");
const { QueryTypes } = require('sequelize');

const technicianName = {
    "workflowtestrbvm@gmail.com": "Aarav",
    "rbvmtestuser2@gmail.com": "Sahil",
    "shubham2000bhardwaj@gmail.com": "Shubham",
    "eysample6@gmail.com": "Sofia",
    "rbvmtestuser3@gmail.com": "Sunny",
    "rbvmtestuser1@gmail.com": "William"
}


timeDiffMinutes = async (presentTime, lastTokenCreationTime) => {
    presentTime = new Date();
    return Math.abs(Math.round((((presentTime.getTime() - lastTokenCreationTime.getTime()) / 1000) / 60)));
}

getMEAccessKey = async () => {
    const client_id = constant.ITSM_manageEngine.client_id;
    const client_secret = constant.ITSM_manageEngine.client_secret;
    const grant_type = constant.ITSM_manageEngine.grant_type;
    const refresh_token = constant.ITSM_manageEngine.refresh_token;
    var data = await fetch(`https://accounts.zoho.in/oauth/v2/token?client_id=${client_id}&client_secret=${client_secret}&grant_type=${grant_type}&refresh_token=${refresh_token}`, { method: 'POST' })
    data = await data.json()
    return data["access_token"]
}

// getMEAPICallData = async (APIendpoint, method, body = null) => {
//     timeDiffBtTokenCreation = await timeDiffMinutes(presentTime, lastTokenCreationTime)
//     if (initializeToken || (timeDiffBtTokenCreation > 55)) {
//         //console.log("Creation New token " + timeDiffBtTokenCreation)
//         access_token = await getMEAccessKey()
//         lastTokenCreationTime = new Date();
//         initializeToken = false
//     }
//     //console.log("access token is", access_token);
//     //const access_token = "1000.9658627af9d512f3520e398832f64df9.ea608e63a11d5a5b09d40b0ef45830c6"
//     var data = await fetch((manageEngineAPI + APIendpoint), {
//         method: method,
//         headers: {
//             'Accept': 'application/vnd.manageengine.sdp.v3+json',
//             'Authorization': `Zoho-oauthtoken ${access_token}`,
//             'Content-Type': 'application/x-www-form-urlencoded'
//         },
//         body: body
//     })
//     data = await data.json()
//     return data
// }

const getMEAPICallData = async (endpoint, method, body = null) => {
  const url = manageEngineAPI + endpoint;

  const response = await axios({
    url,
    method,
    headers: {
      TECHNICIAN_KEY: process.env.ITSM_SAILIFE,
      "Content-Type": "application/json"
    },
    data: body,
    httpsAgent: new (require("https").Agent)({ rejectUnauthorized: false })
  });

  return response.data;
};



exports.sendRequest = async (req, res, next) => {
    let requestParmsInput = req.body;
    //console.log("Received requestParmsInput:", requestParmsInput);

    const formBody = new URLSearchParams();
    formBody.append('input_data', JSON.stringify(requestParmsInput));

    try {
        const access_token = await getMEAccessKey();
        //console.log("Access Token Created For The Send Request API:", access_token);

        const response = await axios.post(`${manageEngineAPI}requests/`, formBody.toString(), {
            headers: {
                'Accept': 'application/vnd.manageengine.sdp.v3+json',
                'Authorization': `Zoho-oauthtoken ${access_token}`,
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });

        const data = response.data;
        //console.log("ManageEngine response:", data);

        if (data && data.request && data.request.id) {
            try {
                //console.log(data.request);
                await storeRequestData(data.request);
                //console.log('Data stored in the database successfully.');
                await sendTicketCreatedEmail(requestParmsInput.request.requester.email_id, data.request.id);
                await sendTicketAssignedToTechnicianEmail(requestParmsInput.request.technician.email_id, data.request.id);
                // Notify the technician about the new ticket
                if (requestParmsInput.request.technician && requestParmsInput.request.technician.email_id) {
                    let t_name = technicianName[requestParmsInput.request.technician.email_id];
                    //await notifyTechnician(requestParmsInput.request.technician.email_id, t_name, data.request.id);
                }

            } catch (dbError) {
                //console.log('Error storing data in the database:', dbError.message);
                loggerObj.writeLogError('sendRequest', dbError.message, dbError.statusCode, dbError.stack);
            }
            return res.status(200).json({
                success: true,
                message: "Data fetch successfully",
                result: data,
              });
        } else {
            return res.status(200).json({ result: {} });
        }
    } catch (error) {
        //console.log("Error is:" + error);
        var errorMessage = error.message !== undefined ? error.message : "";
        var errorStatusCode = error.statusCode !== undefined ? error.statusCode : "";
        var errorStack = error.stack !== undefined ? error.stack : "";

        loggerObj.writeLogError('sendRequest', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: errorMessage
        });
    }
};


// exports.getAssets = async (req, res, next) => {
//     try {
//         var query = '{"list_info":{"row_count":1000000}}'
//         var formBody = ([(encodeURIComponent("input_data") + "=" + encodeURIComponent(query))]).join("&");
//         var data = await getMEAPICallData(("assets/?" + formBody), "GET")
//         var result = []
//         var assetData = {}
//         var index = 0;
//         //console.log(data["assets"]);
//         while (index < data["assets"].length) {
//             assetData = {}
//             assetData["id"] = data["assets"][index]["id"]
//             assetData["assetName"] = data["assets"][index]["name"]
//             result.push(assetData)
//             index++
//         }
//         if (result) {
//             return res.status(200).json({ result });
//         } else {
//             return res.status(200).json({ result: {} });
//         }
//     }
//     catch (error) {
//         //console.log("error is:" + error);
//         var errorMessage = error.message != undefined ? error.message : "";
//         var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
//         var errorStack = error.stack != undefined ? error.stack : "";

//         // Write error in the log file
//         loggerObj.writeLogError('getAssets', errorMessage, errorStatusCode, errorStack);
//         return res.status(500).json({
//             error: error.message ? error.message : error.message
//         });
//     }
// }

exports.getAssets = async (req, res) => {
  try {
    const data = await getMEAPICallData("assets", "GET");

    const result = (data.assets || []).map(a => ({
      id: a.id,
      assetName: a.name
    }));

    return res.status(200).json({ result });
  } catch (error) {
    loggerObj.writeLogError(
      "getAssets",
      error.message || "",
      error.statusCode || 500,
      error.stack || ""
    );

    return res.status(500).json({ error: error.message });
  }
};

exports.getSites = async (req, res) => {
  try {
    const data = await getMEAPICallData("sites", "GET");

    const result = (data.sites || []).map(site => ({
      id: site.id,
      siteName: site.name
    }));

    return res.status(200).json({ result });
  } catch (error) {
    return res.status(500).json({
      error: error.message || "Failed to fetch sites"
    });
  }
};


// exports.getSites = async (req, res, next) => {
//     try {
//         query = '{"list_info":{"row_count":1000000}}'
//         var formBody = ([(encodeURIComponent("input_data") + "=" + encodeURIComponent(query))]).join("&");
//         var data = await getMEAPICallData("sites/?" + formBody, "GET")
//         var result = []
//         var siteData = {}
//         var index = 0;
//         while (index < data["sites"].length) {
//             // console.log(data["sites"]["index"]);
//             siteData = {}
//             if (!data["sites"][index]["deleted"]) {
//                 siteData["id"] = data["sites"][index]["id"]
//                 siteData["siteName"] = data["sites"][index]["name"]
//                 result.push(siteData)
//             }
//             index++;
//         }
//         if (result) {
//             return res.status(200).json({ result });
//         } else {
//             return res.status(200).json({ result: {} });
//         }
//     }
//     catch (error) {
//         //console.log("error is:" + error);
//         var errorMessage = error.message != undefined ? error.message : "";
//         var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
//         var errorStack = error.stack != undefined ? error.stack : "";

//         // Write error in the log file
//         loggerObj.writeLogError('getAssets', errorMessage, errorStatusCode, errorStack);
//         return res.status(500).json({
//             error: error.message ? error.message : error.message
//         });
//     }
// }

// exports.getGroups = async (req, res, next) => {
//     let siteID = req.params.siteID;
//     try {
//         var data = await getMEAPICallData(("sites/" + siteID + "/groups/"), "GET")
//         var result = []
//         var index = 0;
//         while (index < data["groups"].length) {
//             result.push(data["groups"][index])
//             index++
//         }
//         if (result) {
//             return res.status(200).json({ result });
//         } else {
//             return res.status(200).json({ result: {} });
//         }
//     }
//     catch (error) {
//         //console.log("error is:" + error);
//         var errorMessage = error.message != undefined ? error.message : "";
//         var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
//         var errorStack = error.stack != undefined ? error.stack : "";

//         // Write error in the log file
//         loggerObj.writeLogError('getAssets', errorMessage, errorStatusCode, errorStack);
//         return res.status(500).json({
//             error: error.message ? error.message : error.message
//         });
//     }
// }

exports.getGroups = async (req, res) => {
  const { siteID } = req.params;

  if (!siteID) {
    return res.status(400).json({ error: "siteID is required" });
  }

  try {
    const data = await getMEAPICallData(`sites/${siteID}/groups`, "GET");

    const result = (data.groups || []).map(group => ({
      id: group.id,
      name: group.name
    }));

    return res.status(200).json({ result });
  } catch (error) {
    loggerObj.writeLogError(
      "getGroups",
      error.message || "",
      error.statusCode || 500,
      error.stack || ""
    );

    return res.status(500).json({
      error: error.message || "Failed to fetch groups"
    });
  }
};


// exports.getTechnicians = async (req, res, next) => {
//     let groupID = req.params.groupID;
//     try {
//         var data = await getMEAPICallData(("groups/" + groupID), "GET")
//         var result = []
//         var technicianData = {}
//         var index = 0;
//         while (index < data["group"]["technicians"].length) {
//             technicianData = {}
//             technicianData["technicianID"] = data["group"]["technicians"][index]["id"]
//             technicianData["technicianName"] = data["group"]["technicians"][index]["name"]
//             technicianData["technicianDisplayName"] = data["group"]["technicians"][index]["first_name"]
//             technicianData["technicianEmail"] = data["group"]["technicians"][index]["email_id"]
//             result.push(technicianData)
//             index++
//         }
//         if (result) {
//             return res.status(200).json({ result });
//         } else {
//             return res.status(200).json({ result: {} });
//         }
//     }
//     catch (error) {
//         //console.log("error is:" + error);
//         var errorMessage = error.message != undefined ? error.message : "";
//         var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
//         var errorStack = error.stack != undefined ? error.stack : "";

//         // Write error in the log file
//         loggerObj.writeLogError('getAssets', errorMessage, errorStatusCode, errorStack);
//         return res.status(500).json({
//             error: error.message ? error.message : error.message
//         });
//     }
// }

exports.getTechnicians = async (req, res) => {
  try {
    let { pageNumber = 1, pageSize = 10 } = req.query;

    pageNumber = parseInt(pageNumber);
    pageSize = parseInt(pageSize);

    if (pageNumber < 1 || pageSize < 1) {
      return res.status(400).json({ error: "Invalid pagination values" });
    }

    const MAX_PAGE_SIZE = 100;
    if (pageSize > MAX_PAGE_SIZE) pageSize = MAX_PAGE_SIZE;

    let startIndex = 1;
    const rowCount = 100;
    let allTechnicians = [];
    let hasMore = true;

    while (hasMore) {
      const query = {
        list_info: {
          start_index: startIndex,
          row_count: rowCount
        }
      };

      const data = await getMEAPICallData(
        `technicians?input_data=${encodeURIComponent(JSON.stringify(query))}`,
        "GET"
      );

      const technicians = data.technicians || [];
      allTechnicians.push(...technicians);

      hasMore = data.list_info?.has_more_rows;
      startIndex += rowCount;
    }

    const totalCount = allTechnicians.length;

    const offset = (pageNumber - 1) * pageSize;
    const paginatedData = allTechnicians.slice(offset, offset + pageSize);

    const result = paginatedData.map(t => ({
      technicianID: t.id,
      technicianName: t.name,
      technicianDisplayName: t.first_name,
      technicianEmail: t.email_id
    }));

    return res.status(200).json({
      result,
      payloadCount: result.length,
    });

  } catch (error) {
    loggerObj.writeLogError(
      "getTechnicians",
      error.message || "",
      error.statusCode || 500,
      error.stack || ""
    );

    return res.status(500).json({
      error: error.message || "Failed to fetch technicians"
    });
  }
};

// exports.getRequestsData = async (req, res, next) => {
//     let requestsCount = req.params.requestsCount;
//     //console.log(requestsCount)
//     try {
//         let pageCount = 1;
//         let query = "";
//         let result = [];

//         var index = 0;
//         while (true) {
//             query = `{"list_info":{"row_count":"100","page":"${pageCount}"}}`
//             var formBody = ([(encodeURIComponent("input_data") + "=" + encodeURIComponent(query))]).join("&");
//             var data = await getMEAPICallData("requests/?" + formBody, "GET")
//             index = 0
//             while (index < data["requests"].length) {
//                 reqDetails = await getMEAPICallData("requests/" + data["requests"][index]["id"], "GET")
//                 result.push(reqDetails["request"])
//                 index++
//             }

//             if (data["list_info"]["has_more_rows"]) {
//                 pageCount++
//             }
//             else {
//                 break
//             }
//         }
//         if (result) {
//             return res.status(200).json({ result });
//         } else {
//             return res.status(200).json({ result: {} });
//         }
//     }
//     catch (error) {
//         //console.log("error is:" + error);
//         var errorMessage = error.message != undefined ? error.message : "";
//         var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
//         var errorStack = error.stack != undefined ? error.stack : "";

//         // Write error in the log file
//         loggerObj.writeLogError('getAssets', errorMessage, errorStatusCode, errorStack);
//         return res.status(500).json({
//             error: error.message ? error.message : error.message
//         });
//     }
// }

// exports.getRequestsDueDateData = async (req, res, next) => {
//     try {
//         let pageCount = 1;
//         let query = "";
//         let result = [];

//         var index = 0;
//         let todayDate = moment(new Date()).format("YYYY-MM-DD");
//         const resultData = {
//             "netRequestCount": 0,
//             "DueToday": {
//                 count: 0,
//                 requestList: []
//             },
//             "Overdue": {
//                 count: 0,
//                 requestList: []
//             },
//             "UnassignedDueDate": {
//                 count: 0,
//                 requestList: []
//             }
//         }
//         let count = 0;
//         while (true) {
//             query = `{"list_info":{"row_count":"100","page":"${pageCount}"}}`
//             var formBody = ([(encodeURIComponent("input_data") + "=" + encodeURIComponent(query))]).join("&");
//             var data = await getMEAPICallData("requests/?" + formBody, "GET")
//             index = 0;
//             //return res.status(200).json(data["requests"]);
//             while (index < data["requests"].length) {
//                 let requestData = data["requests"][index];
//                 let dueTime = (requestData["due_by_time"] && requestData["due_by_time"]["value"]) ? parseInt(requestData["due_by_time"]["value"]) : null;
//                 let dueDate = null;
//                 if (dueTime) {
//                     dueDate = moment(new Date(dueTime)).format("YYYY-MM-DD");
//                 }

//                 if (dueDate) {
//                     const diffTime = Math.abs(new Date(todayDate).getTime() - new Date(dueDate).getTime());
//                     const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
//                     if (diffDays == 0) {
//                         resultData["DueToday"]["count"]++;
//                         resultData["DueToday"]["requestList"].push(requestData);
//                     } else if (diffDays > 0) {
//                         resultData["Overdue"]["count"]++;
//                         resultData["Overdue"]["requestList"].push(requestData);
//                     }
//                 } else {
//                     resultData["UnassignedDueDate"]["count"]++;
//                     resultData["UnassignedDueDate"]["requestList"].push(requestData);
//                 }
//                 index++;
//                 count++;
//             }

//             if (data["list_info"]["has_more_rows"]) {
//                 pageCount++
//             }
//             else {
//                 resultData["netRequestCount"] = count;
//                 break;
//             }
//         }

//         return res.status(200).json({ resultData });

//     } catch (error) {
//         //console.log("error is:", error);
//         const errorMessage = error.message !== undefined ? error.message : "";
//         const errorStatusCode = error.statusCode !== undefined ? error.statusCode : "";
//         const errorStack = error.stack !== undefined ? error.stack : "";

//         // Write error in the log file
//         loggerObj.writeLogError('getRequestsDueDateData', errorMessage, errorStatusCode, errorStack);
//         return res.status(500).json({
//             error: errorMessage
//         });
//     }
// };

exports.getRequestsData = async (req, res) => {
  try {
    let { pageNumber = 1, pageSize = 20 } = req.query;

    pageNumber = parseInt(pageNumber);
    pageSize = parseInt(pageSize);

    if (pageNumber < 1 || pageSize < 1) {
      return res.status(400).json({ error: "Invalid pagination values" });
    }

    if (pageSize > 100) pageSize = 100;

    const startIndex = (pageNumber - 1) * pageSize + 1;

    const query = {
      list_info: {
        start_index: startIndex,
        row_count: pageSize
      },
    //   search_fields: {
    //     udf_sourcessystem: "RBVM_APP"
    //   }
    };

    const data = await getMEAPICallData(
      `requests?input_data=${encodeURIComponent(JSON.stringify(query))}`,
      "GET"
    );

    const requests = data.requests || [];

    const result = requests.map(r => ({
      requestId: r.id,
      subject: r.subject,
      status: r.status?.name,
      priority: r.priority?.name,
      dueByTime: r.due_by_time?.display_value || null,
      createdTime: r.created_time?.display_value || null
    }));

    return res.status(200).json({
      result,
      payloadCount: result.length,
      netCount: data.list_info?.total_count || result.length,
      pageNumber,
      pageSize
    });

  } catch (error) {
    loggerObj.writeLogError(
      "getRequestsData",
      error.message || "",
      error.statusCode || 500,
      error.stack || ""
    );

    return res.status(500).json({ error: error.message });
  }
};

exports.getRequestsDueDateData = async (req, res) => {
  try {
    let { pageNumber = 1, pageSize = 20 } = req.query;

    pageNumber = parseInt(pageNumber);
    pageSize = parseInt(pageSize);
    if (pageSize > 100) pageSize = 100;

    const startIndex = (pageNumber - 1) * pageSize + 1;
    const today = moment().format("YYYY-MM-DD");

    const query = {
      list_info: {
        start_index: startIndex,
        row_count: pageSize
      },
    //   search_fields: {
    //     udf_sourcessystem: "RBVM_APP"
    //   }
    };

    const data = await getMEAPICallData(
      `requests?input_data=${encodeURIComponent(JSON.stringify(query))}`,
      "GET"
    );

    const resultData = {
      netRequestCount: data.list_info?.total_count || 0,
      DueToday: { count: 0, requestList: [] },
      Overdue: { count: 0, requestList: [] },
      UnassignedDueDate: { count: 0, requestList: [] }
    };

    (data.requests || []).forEach(r => {
      const dueTime = r.due_by_time?.value
        ? moment(parseInt(r.due_by_time.value)).format("YYYY-MM-DD")
        : null;

      if (!dueTime) {
        resultData.UnassignedDueDate.count++;
        resultData.UnassignedDueDate.requestList.push(r);
        return;
      }

      if (dueTime === today) {
        resultData.DueToday.count++;
        resultData.DueToday.requestList.push(r);
      } else if (moment(dueTime).isBefore(today)) {
        resultData.Overdue.count++;
        resultData.Overdue.requestList.push(r);
      }
    });

    return res.status(200).json({
      resultData,
      pageNumber,
      pageSize
    });

  } catch (error) {
    loggerObj.writeLogError(
      "getRequestsDueDateData",
      error.message || "",
      error.statusCode || 500,
      error.stack || ""
    );

    return res.status(500).json({ error: error.message });
  }
};


// exports.OldgetRequestsDueDateData = async (req, res, next) => {
//     try {
//         const query = '{"list_info":{"row_count":1000000}}';
//         const formBody = ([(encodeURIComponent("input_data") + "=" + encodeURIComponent(query))]).join("&");
//         const data = await getMEAPICallData("requests/?" + formBody, "GET");

//         const result = {
//             "netRequestCount": 0,
//             "DueToday": {
//                 count: 0,
//                 requestList: []
//             },
//             "Overdue": {
//                 count: 0,
//                 requestList: []
//             }
//         };

//         const today = moment().startOf('day');
//         //console.log("Today's date:", today.format());

//         let index = 0;

//         while (index < data["requests"].length) {
//             //console.log("-------------------------------------------");
//             //console.log(data["requests"][index]["due_by_time"]);
//             //console.log("------------------------------------------------");
//             const dueDate = moment(data["requests"][index]["due_by_time"]);

//             if (dueDate.isSame(today, 'day')) {
//                 result["DueToday"]["count"]++;
//                 result["DueToday"]["requestList"].push(data["requests"][index]);
//             } else if (dueDate.isBefore(today)) {
//                 result["Overdue"]["count"]++;
//                 result["Overdue"]["requestList"].push(data["requests"][index]);
//             }

//             result["netRequestCount"]++;
//             index++;
//         }

//         if (result) {
//             return res.status(200).json({ result });
//         } else {
//             return res.status(200).json({ result: {} });
//         }
//     } catch (error) {
//         console.log("error is:", error);
//         const errorMessage = error.message !== undefined ? error.message : "";
//         const errorStatusCode = error.statusCode !== undefined ? error.statusCode : "";
//         const errorStack = error.stack !== undefined ? error.stack : "";

//         // Write error in the log file
//         loggerObj.writeLogError('getRequestsDueDateData', errorMessage, errorStatusCode, errorStack);
//         return res.status(500).json({
//             error: errorMessage
//         });
//     }
// };

exports.getRequestsStatusData = async (req, res) => {
  try {
    let { pageNumber = 1, pageSize = 50 } = req.query;

    pageNumber = parseInt(pageNumber);
    pageSize = parseInt(pageSize);
    if (pageSize > 100) pageSize = 100;

    const startIndex = (pageNumber - 1) * pageSize + 1;

    const query = {
      list_info: {
        start_index: startIndex,
        row_count: pageSize
      },
    //   search_fields: {
    //     udf_sourcessystem: "RBVM_APP"
    //   }
    };

    const data = await getMEAPICallData(
      `requests?input_data=${encodeURIComponent(JSON.stringify(query))}`,
      "GET"
    );

    const statusSummary = {};
    let totalCount = 0;

    (data.requests || []).forEach(reqItem => {
      const statusName = reqItem.status?.name || "Unknown";

      if (!statusSummary[statusName]) {
        statusSummary[statusName] = {
          count: 0,
          requestList: []
        };
      }

      statusSummary[statusName].count++;
      statusSummary[statusName].requestList.push({
        requestId: reqItem.id,
        subject: reqItem.subject,
        priority: reqItem.priority?.name || null,
        dueByTime: reqItem.due_by_time?.display_value || null,
        createdTime: reqItem.created_time?.display_value || null
      });

      totalCount++;
    });

    return res.status(200).json({
      netRequestCount: data.list_info?.total_count || totalCount,
      statusSummary,
      pageNumber,
      pageSize
    });

  } catch (error) {
    loggerObj.writeLogError(
      "getRequestsStatusData",
      error.message || "",
      error.statusCode || 500,
      error.stack || ""
    );

    return res.status(500).json({
      error: error.message || "Failed to fetch request status data"
    });
  }
};


exports.getRequestsModeCategoryLevelPriorityData = async (req, res, next) => {
    try {
        var pageCount = 1;
        const result = {
            "netRequests": 0,
            "mode": {
                "E-Mail": 0,
                "Live Chat": 0,
                "Mobile Application": 0,
                "Phone Call": 0,
                "Web Form": 0,
                "Unassigned": 0
            },
            "category": {
                "Desktop Hardware": 0,
                "Firewall": 0,
                "General": 0,
                "Hardware": 0,
                "Internet": 0,
                "Network": 0,
                "Operating System": 0,
                "Printers": 0,
                "Routers": 0,
                "Services": 0,
                "Software": 0,
                "Switches": 0,
                "Telephone": 0,
                "User Administration": 0,
                "Unassigned": 0
            },
            "level": {
                "Tier 1": 0,
                "Tier 2": 0,
                "Tier 3": 0,
                "Tier 4": 0,
                "Unassigned": 0
            },
            "priority": {
                "High": 0,
                "Low": 0,
                "Medium": 0,
                "Normal": 0,
                "Unassigned": 0
            }
        };
        var index = 0;
        while (true) {
            query = `{"list_info":{"row_count":"100","page":"${pageCount}"}}`
            var formBody = ([(encodeURIComponent("input_data") + "=" + encodeURIComponent(query))]).join("&");
            var data = await getMEAPICallData("requests/?" + formBody, "GET")
            result["netRequests"] += data["list_info"]["row_count"]
            index = 0
            const requestsPromises = data.requests.map(async request => {
                const reqDetails = await getMEAPICallData(`requests/${request.id}`, "GET");
                return {
                    mode: reqDetails.request.mode ? reqDetails.request.mode.name : "Unassigned",
                    category: reqDetails.request.category ? reqDetails.request.category.name : "Unassigned",
                    level: reqDetails.request.level ? reqDetails.request.level.name : "Unassigned",
                    priority: reqDetails.request.priority ? reqDetails.request.priority.name : "Unassigned"
                };
            });
            const results = await Promise.all(requestsPromises);
            // Update counts
            results.forEach(resultItem => {
                result.mode[resultItem.mode]++;
                result.category[resultItem.category]++;
                result.level[resultItem.level]++;
                result.priority[resultItem.priority]++;
            });
            if (data["list_info"]["has_more_rows"]) { pageCount++ }
            else { break }
        }
        //if (!data || !data.requests || data.requests.length === 0) {
        //    return res.status(200).json({ result: {} });
        //}
        if (result) {
            return res.status(200).json({ result });
        } else {
            return res.status(200).json({ result: {} });
        }
    }
    //return res.status(200).json({ result });
    catch (error) {
        // console.log("error is:" + error);
        const errorMessage = error.message || "";
        const errorStatusCode = error.statusCode || "";
        const errorStack = error.stack || "";

        // Write error in the log file
        loggerObj.writeLogError('getAssets', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: errorMessage || "Internal server error"
        });
    }
}
exports.sendBulkRequest = async (req, res, next) => {
    let requestList = req.body;
    let result = [];
    //console.log("Received requestList:", requestList);

    try {
        for (let i = 0; i < requestList.length; i++) {
            //console.log(`Processing request ${i + 1} of ${requestList.length}`);
            const formBody = new URLSearchParams();
            formBody.append('input_data', JSON.stringify(requestList[i]));

            try {
                const access_token = await getMEAccessKey();
                //console.log("Access Token Created For The Send Request API:", access_token);

                const response = await axios.post(`${manageEngineAPI}requests/`, formBody.toString(), {
                    headers: {
                        'Accept': 'application/vnd.manageengine.sdp.v3+json',
                        'Authorization': `Zoho-oauthtoken ${access_token}`,
                        'Content-Type': 'application/x-www-form-urlencoded'
                    }
                });

                const data = response.data;
                //console.log("ManageEngine response:", data);

                if (data && data.request && data.request.id) {
                    //console.log(`Request ${i + 1} succeeded with ID: ${data.request.id}`);
                    try {
                        await storeRequestData(data.request);
                        //console.log('Data stored in the database successfully.');
                        
                        await sendTicketCreatedEmail(requestList[i].request.requester.email_id, data.request.id);
                        await sendTicketAssignedToTechnicianEmail(requestList[i].request.technician.email_id, data.request.id);
                        // Notify the technician about the new ticket
                        if (requestList[i].request.technician && requestList[i].request.technician.email_id) {
                            let t_name = technicianName[requestList[i].request.technician.email_id];
                            // await notifyTechnician(requestList[i].request.technician.email_id, t_name, data.request.id);
                            //console.log('Technician notified successfully.');
                        }

                        result.push({ request: requestList[i], result: data });
                    } catch (dbError) {
                        //console.log('Error storing data in the database:', dbError.message);
                        loggerObj.writeLogError('sendBulkRequest', dbError.message, dbError.statusCode, dbError.stack);
                        result.push({ request: requestList[i], error: dbError.message });
                    }
                } else {
                    //console.log(`Request ${i + 1} did not return a valid response.`);
                    result.push({ request: requestList[i], result: {} });
                }
            } catch (apiError) {
                //console.log(`Error in API request for request ${i + 1}:`, apiError);
                var errorMessage = apiError.message !== undefined ? apiError.message : "";
                var errorStatusCode = apiError.statusCode !== undefined ? apiError.statusCode : "";
                var errorStack = apiError.stack !== undefined ? apiError.stack : "";

                // Write error in the log file
                loggerObj.writeLogError('sendBulkRequest', errorMessage, errorStatusCode, errorStack);
                result.push({ request: requestList[i], error: errorMessage });
            }
        }

        //console.log("All requests processed. Result:", result);
        return res.status(200).json({
            success: true,
            message: "Data fetch successfully",
            result: result || [],
          });
    } catch (error) {
        //console.log("Unexpected error:", error);
        var errorMessage = error.message !== undefined ? error.message : "";
        var errorStatusCode = error.statusCode !== undefined ? error.statusCode : "";
        var errorStack = error.stack !== undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('sendBulkRequest', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: errorMessage
        });
    }
};

exports.sendBulkRequestbyIP = async (req, res, next) => {
    var hostIPProvided = req.query.hostip;
    var siteProvided = req.query.site;
    var groupProvided = req.query.group;
    var technicianProvided = req.query.technician;
    
    try {
        var result = await sequelizeDb.query(
            `SELECT hostIP, cveID, severity, package 
             FROM ${hostVulnerabilityListGrype} 
             WHERE hostIP = :hostIPProvided`, 
            { 
                replacements: { hostIPProvided }, 
                type: QueryTypes.SELECT 
            }
        );

        var requestTemplate = {
            "request": {
                "impact_details": "",
                "requester": {
                    "email_id": "shubham2000bhardwaj@gmail.com"
                },
                "subject": "",
                "description": "",
                "email_ids_to_notify": [""],
                "resolution": { "content": "" },
                "site": { "name": "" },
                "group": { "name": "" },
                "technician": { "email_id": "" }
            }
        };

        for (let i = 0; i < result.length; i++) {
            requestTemplate["request"]["subject"] = `${result[i]["hostIP"]}_${result[i]["cveID"]}_${result[i]["severity"]}_${result[i]["package"]}`;
            requestTemplate["request"]["site"]["name"] = siteProvided;
            requestTemplate["request"]["group"]["name"] = groupProvided;
            requestTemplate["request"]["technician"]["email_id"] = technicianProvided;
            
            var formBody = `input_data=${encodeURIComponent(JSON.stringify(requestTemplate))}`;
            const data = await getMEAPICallData(`requests/?${formBody}`, "POST");
        }

        return res.status(200).json({ result: result.length ? "Tickets successfully created" : {} });
    } 
    catch (error) {
        loggerObj.writeLogError('sendRequest', error.message || "", error.statusCode || "", error.stack || "");
        return res.status(500).json({ error: error.message || "Unknown error" });
    }
};




exports.escalateOpenTickets = async (req, res, next) => {
    const { ids } = req.body; // Expecting an array of ManageEngineIds in the request body

    // Validate input
    if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid or missing ManageEngineIds in request",
            payloadCount: 0
        });
    }

    try {
        let query = `
            SELECT * 
            FROM csp_manage_ticket_records
            WHERE Status = 'Open'
            AND ManageEngineId IN (:ids);
        `;

        const tickets = await sequelizeDb.query(query, {
            replacements: { ids },
            type: QueryTypes.SELECT
        });

        if (tickets && tickets.length > 0) {
            for (const ticket of tickets) {
                const technicianEmail = ticket.technicianEmail;
                const requesterEmail = ticket.requesterEmail;
                const technicianName = ticket.technicianName;
                const manageEngineId = ticket.ManageEngineId;

                //await emailController.notifyTechnician(technicianEmail, technicianName, manageEngineId);
            }

            return res.status(200).json({
                success: true,
                message: "Escalation emails sent successfully",
                payloadCount: tickets.length
            });
        } else {
            return res.status(200).json({
                success: false,
                message: "No open tickets with the provided ManageEngineIds found",
                payloadCount: 0
            });
        }
    } catch (error) {
        //console.log("Error:", error);
        const errorMessage = error.message || "";
        const errorStatusCode = error.statusCode || "";
        const errorStack = error.stack || "";

        // Write error in log file
        loggerObj.writeLogError("escalateOpenTickets", errorMessage, errorStatusCode, errorStack);

        return res.status(500).json({
            error: errorMessage
        });
    }
};


exports.getDataDepartmentWise = async (req, res, next) => {
    try {
        let pageCount = 1;
        let query = "";
        let result = [];

        var index = 0;

        const resultData = {
            "netRequestCount": 0,
            "Business": {
                count: 0,
                requestList: []
            },
            "IT": {
                count: 0,
                requestList: []
            },
            "Network": {
                count: 0,
                requestList: []
            },
            "Devops": {
                count: 0,
                requestList: []
            },
            "Security": {
                count: 0,
                requestList: []
            },
            "Unassigned": {
                count: 0,
                requestList: []
            }
        }
        let count = 0;
        while (true) {
            query = `{"list_info":{"row_count":"100","page":"${pageCount}"}}`
            var formBody = ([(encodeURIComponent("input_data") + "=" + encodeURIComponent(query))]).join("&");
            var data = await getMEAPICallData("requests/?" + formBody, "GET")
            index = 0;
            while (index < data["requests"].length) {
                let requestData = data["requests"][index];
                let status = (requestData["status"] && requestData["status"]["name"]) ? requestData["status"]["name"] : "";
                let groupName = (requestData["group"] && requestData["group"]["name"]) ? requestData["group"]["name"] : "Unassigned";
                if (status == "Open") {
                    //console.log("groupName is", groupName);
                    if (resultData[groupName]) {
                        resultData[groupName]["count"]++;
                        resultData[groupName]["requestList"].push(requestData);

                    }
                }
                index++;
                count++;
            }

            if (data["list_info"]["has_more_rows"]) {
                pageCount++
            }
            else {
                resultData["netRequestCount"] = count;
                break;
            }
        }

        return res.status(200).json({ resultData });

    } catch (error) {
        //console.log("error is:", error);
        const errorMessage = error.message !== undefined ? error.message : "";
        const errorStatusCode = error.statusCode !== undefined ? error.statusCode : "";
        const errorStack = error.stack !== undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('getRequestsDueDateData', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: errorMessage
        });
    }
};


