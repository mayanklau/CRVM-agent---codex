const constant = require("../../../../config/constant.js");
const loggerObj = require("../../../../core/logger.js");
process.env["NODE_TLS_REJECT_UNAUTHORIZED"] = 0

const microfocusAPI = constant.ITSM_microfocus.appurl
const microfocusTenantId = constant.ITSM_microfocus.tenantid

getAccessKey = async () => {
    const username = constant.ITSM_microfocus.username
    const password = constant.ITSM_microfocus.password
    var body = `{"login":"${username}","password":"${password}"}`
    var data = await fetch(`${microfocusAPI}/auth/authentication-endpoint/authenticate/token?TENANTID=${microfocusTenantId}`, {
        method: 'POST',
        body: body
    })
    data = await data.text()
    return data
}


getAPICallData = async (APIendpoint, method, body = null) => {
    authToken = await getAccessKey()
    var data = await fetch((microfocusAPI + "/rest/" + `${microfocusTenantId}` + "/ems/" + APIendpoint), {
        method: method,
        headers: {
            'Content-Type': 'application/json',
            'Cookie': `SMAX_AUTH_TOKEN=${authToken}`
        },
        body: body
    })
    data = await data.json()
    return data
}

exports.getIncidentsData = async (req, res, next) => {
    requestParms = "Id,Status,OwnedByPerson,OwnedByPerson.Name,OwnedByPerson.Email"
    var params = ([(encodeURIComponent("layout") + "=" + encodeURIComponent(requestParms))]).join("&");
    try {
        var data = await getAPICallData("Incident?" + params, "GET")
        if (data) {
            return res.status(200).json({ result: data });
        } else {
            return res.status(200).json({ result: {} });
        }
    }
    catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('getRequests', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}

exports.getIncidentsPriorityData = async (req, res, next) => {
    requestParms = "Id,Status,OwnedByPerson,OwnedByPerson.Name,OwnedByPerson.Email,Priority"
    var params = ([(encodeURIComponent("layout") + "=" + encodeURIComponent(requestParms))]).join("&");
    try {
        var data = await getAPICallData("Incident?" + params, "GET")
        var result = {
            netIncidents: 0,
            priority: {
                "CriticalPriority": 0,
                "HighPriority": 0,
                "MediumPriority": 0,
                "LowPriority": 0,
                "undefined": 0
            }
        }
        var index = 0;
        while (index < data["entities"].length) {
            result["priority"][data["entities"][index]["properties"]["Priority"]]++
            result["netIncidents"]++
            index++
        }
        if (result) {
            return res.status(200).json({ result: result });
        } else {
            return res.status(200).json({ result: {} });
        }
    }
    catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('getRequests', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}
/*
exports.sendIncident = async (req, res, next) => {
    let requestPayload = JSON.stringify(req.body)
    try{
        var data = await getAPICallData("incidents.json/","POST",requestPayload)
        if (data) {
            return res.status(200).json({ result: data });
        } else {
            return res.status(200).json({ result: {} });
        }
    }
    catch (error) {
        console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('sendRequest', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}

exports.getIncidentsPriorityData = async (req, res, next) => {
    try{
        var data = await getAPICallData("incidents.json/","GET")
        var result = {
            netIncidents: 0,
            priority : {
                "Critical": 0,
                "High": 0,
                "Medium": 0,
                "Low": 0,
                "None": 0,
            }
        }
        var index = 0;
        while(index<data.length){
            result["priority"][data[index]["priority"]]++
            result["netIncidents"]++
            index++
        }
        if (result) {
            return res.status(200).json({ result });
        } else {
            return res.status(200).json({ result: {}});
        }
    }
    catch (error) {
        console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('getAssets', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}
*/