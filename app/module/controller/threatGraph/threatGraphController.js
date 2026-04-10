const axios = require("axios");
const loggerObj = require("../../../core/logger.js");

exports.reportCount = async (req, res, next) => {
  try {
    const apiUrl = "http://10.20.40.115:8080/graphql";
    const requestBody = req.body;

    const response = await axios.post(apiUrl, requestBody, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer 208cc01e-775e-46d9-bcf3-14fe50f45a0a`,
      },
    });


    if (response.data) {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: response.data,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: {},
      });
    }
  } catch (error) {
    //console.log("error is:" + error);
    let errorMessage = error.message !== undefined ? error.message : "";
    let errorStatusCode = error.response?.status || 500;
    let errorStack = error.stack !== undefined ? error.stack : "";

    loggerObj.writeLogError(
      "queryGraphQL",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: errorMessage,
    });
  }
};


exports.malwareCount = async (req, res, next) => {
  try {
    const apiUrl = "http://10.20.40.115:8080/graphql";
    const requestBody = req.body;

    const response = await axios.post(apiUrl, requestBody, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer 208cc01e-775e-46d9-bcf3-14fe50f45a0a`,
      },
    });


    if (response.data) {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: response.data,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: {},
      });
    }
  } catch (error) {
    //console.log("error is:" + error);
    let errorMessage = error.message !== undefined ? error.message : "";
    let errorStatusCode = error.response?.status || 500;
    let errorStack = error.stack !== undefined ? error.stack : "";

    loggerObj.writeLogError(
      "malwareCount",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: errorMessage,
    });
  }
};

exports.indicatorCount = async (req, res, next) => {
  try {
    const apiUrl = "http://10.20.40.115:8080/graphql";
    const requestBody = req.body;

    const response = await axios.post(apiUrl, requestBody, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer 208cc01e-775e-46d9-bcf3-14fe50f45a0a`,
      },
    });


    if (response.data) {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: response.data,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: {},
      });
    }
  } catch (error) {
    //console.log("error is:" + error);
    let errorMessage = error.message !== undefined ? error.message : "";
    let errorStatusCode = error.response?.status || 500;
    let errorStack = error.stack !== undefined ? error.stack : "";

    loggerObj.writeLogError(
      "indicatorCount",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: errorMessage,
    });
  }
};

exports.intrutionSetCount = async (req, res, next) => {
  try {
    const apiUrl = "http://10.20.40.115:8080/graphql";
    const requestBody = req.body;

    const response = await axios.post(apiUrl, requestBody, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer 208cc01e-775e-46d9-bcf3-14fe50f45a0a`,
      },
    });


    if (response.data) {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: response.data,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: {},
      });
    }
  } catch (error) {
    //console.log("error is:" + error);
    let errorMessage = error.message !== undefined ? error.message : "";
    let errorStatusCode = error.response?.status || 500;
    let errorStack = error.stack !== undefined ? error.stack : "";

    loggerObj.writeLogError(
      "intrutionSetCount",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: errorMessage,
    });
  }
};

exports.TopActiveThreat = async (req, res, next) => {
  try {
    const apiUrl = "http://10.20.40.115:8080/graphql";
    const requestBody = req.body;

    const response = await axios.post(apiUrl, requestBody, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer 208cc01e-775e-46d9-bcf3-14fe50f45a0a`,
      },
    });


    if (response.data) {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: response.data,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: {},
      });
    }
  } catch (error) {
    //console.log("error is:" + error);
    let errorMessage = error.message !== undefined ? error.message : "";
    let errorStatusCode = error.response?.status || 500;
    let errorStack = error.stack !== undefined ? error.stack : "";

    loggerObj.writeLogError(
      "TopActiveThreat",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: errorMessage,
    });
  }
};

exports.topTargetedVictim = async (req, res, next) => {
  try {
    const apiUrl = "http://10.20.40.115:8080/graphql";
    const requestBody = req.body;

    const response = await axios.post(apiUrl, requestBody, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer 208cc01e-775e-46d9-bcf3-14fe50f45a0a`,
      },
    });


    if (response.data) {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: response.data,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: {},
      });
    }
  } catch (error) {
    //console.log("error is:" + error);
    let errorMessage = error.message !== undefined ? error.message : "";
    let errorStatusCode = error.response?.status || 500;
    let errorStack = error.stack !== undefined ? error.stack : "";

    loggerObj.writeLogError(
      "topTargetedVictim",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: errorMessage,
    });
  }
};

exports.activeMalware = async (req, res, next) => {
  try {
    const apiUrl = "http://10.20.40.115:8080/graphql";
    const requestBody = req.body;

    const response = await axios.post(apiUrl, requestBody, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer 208cc01e-775e-46d9-bcf3-14fe50f45a0a`,
      },
    });


    if (response.data) {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: response.data,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: {},
      });
    }
  } catch (error) {
    //console.log("error is:" + error);
    let errorMessage = error.message !== undefined ? error.message : "";
    let errorStatusCode = error.response?.status || 500;
    let errorStack = error.stack !== undefined ? error.stack : "";

    loggerObj.writeLogError(
      "activeMalware",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: errorMessage,
    });
  }
};

exports.activeVulnerabilities = async (req, res, next) => {
  try {
    const apiUrl = "http://10.20.40.115:8080/graphql";
    const requestBody = req.body;

    const response = await axios.post(apiUrl, requestBody, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer 208cc01e-775e-46d9-bcf3-14fe50f45a0a`,
      },
    });


    if (response.data) {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: response.data,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: {},
      });
    }
  } catch (error) {
    //console.log("error is:" + error);
    let errorMessage = error.message !== undefined ? error.message : "";
    let errorStatusCode = error.response?.status || 500;
    let errorStack = error.stack !== undefined ? error.stack : "";

    loggerObj.writeLogError(
      "activeVulnerabilities",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: errorMessage,
    });
  }
};

exports.targetedCountries = async (req, res, next) => {
  try {
    const apiUrl = "http://10.20.40.115:8080/graphql";
    const requestBody = req.body;

    const response = await axios.post(apiUrl, requestBody, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer 208cc01e-775e-46d9-bcf3-14fe50f45a0a`,
      },
    });


    if (response.data) {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: response.data,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: {},
      });
    }
  } catch (error) {
    //console.log("error is:" + error);
    let errorMessage = error.message !== undefined ? error.message : "";
    let errorStatusCode = error.response?.status || 500;
    let errorStack = error.stack !== undefined ? error.stack : "";

    loggerObj.writeLogError(
      "targetedCountries",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: errorMessage,
    });
  }
};

exports.reportList = async (req, res, next) => {
  try {
    const apiUrl = "http://10.20.40.115:8080/graphql";
    const requestBody = req.body;

    const response = await axios.post(apiUrl, requestBody, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer 208cc01e-775e-46d9-bcf3-14fe50f45a0a`,
      },
    });


    if (response.data) {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: response.data,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: {},
      });
    }
  } catch (error) {
    //console.log("error is:" + error);
    let errorMessage = error.message !== undefined ? error.message : "";
    let errorStatusCode = error.response?.status || 500;
    let errorStack = error.stack !== undefined ? error.stack : "";

    loggerObj.writeLogError(
      "reportList",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: errorMessage,
    });
  }
};

exports.activeMalware = async (req, res, next) => {
  try {
    const apiUrl = "http://10.20.40.115:8080/graphql";
    const requestBody = req.body;

    const response = await axios.post(apiUrl, requestBody, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer 208cc01e-775e-46d9-bcf3-14fe50f45a0a`,
      },
    });


    if (response.data) {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: response.data,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: {},
      });
    }
  } catch (error) {
    //console.log("error is:" + error);
    let errorMessage = error.message !== undefined ? error.message : "";
    let errorStatusCode = error.response?.status || 500;
    let errorStack = error.stack !== undefined ? error.stack : "";

    loggerObj.writeLogError(
      "activeMalware",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: errorMessage,
    });
  }
};

exports.malwareList = async (req, res, next) => {
  try {
    const apiUrl = "http://10.20.40.115:8080/graphql";
    const requestBody = req.body;

    const response = await axios.post(apiUrl, requestBody, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer 208cc01e-775e-46d9-bcf3-14fe50f45a0a`,
      },
    });


    if (response.data) {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: response.data,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: {},
      });
    }
  } catch (error) {
    //console.log("error is:" + error);
    let errorMessage = error.message !== undefined ? error.message : "";
    let errorStatusCode = error.response?.status || 500;
    let errorStack = error.stack !== undefined ? error.stack : "";

    loggerObj.writeLogError(
      "malwareList",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: errorMessage,
    });
  }
};

exports.indicatorList = async (req, res, next) => {
  try {
    const apiUrl = "http://10.20.40.115:8080/graphql";
    const requestBody = req.body;

    const response = await axios.post(apiUrl, requestBody, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer 208cc01e-775e-46d9-bcf3-14fe50f45a0a`,
      },
    });


    if (response.data) {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: response.data,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: {},
      });
    }
  } catch (error) {
    //console.log("error is:" + error);
    let errorMessage = error.message !== undefined ? error.message : "";
    let errorStatusCode = error.response?.status || 500;
    let errorStack = error.stack !== undefined ? error.stack : "";

    loggerObj.writeLogError(
      "indicatorList",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: errorMessage,
    });
  }
};

exports.intrutionSetList = async (req, res, next) => {
  try {
    const apiUrl = "http://10.20.40.115:8080/graphql";
    const requestBody = req.body;

    const response = await axios.post(apiUrl, requestBody, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer 208cc01e-775e-46d9-bcf3-14fe50f45a0a`,
      },
    });


    if (response.data) {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: response.data,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "GraphQL API Response",
        payload: {},
      });
    }
  } catch (error) {
    //console.log("error is:" + error);
    let errorMessage = error.message !== undefined ? error.message : "";
    let errorStatusCode = error.response?.status || 500;
    let errorStack = error.stack !== undefined ? error.stack : "";

    loggerObj.writeLogError(
      "intrutionSetList",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: errorMessage,
    });
  }
};