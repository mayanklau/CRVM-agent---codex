const axios = require('axios');
exports.getFileData = async (id) => {
    try {
        let url = `http://localhost:3000/upload/${id}`
        const result = await axios.get(url);
        return result;
    } catch (error) {
        //console.log("error is:" + error);
        const errorMessage = error.message || "";
        const errorStatusCode = error.statusCode || "";
        const errorStack = error.stack || "";
        loggerObj.writeLogError('getFileData', errorMessage, errorStatusCode, errorStack);
        return "";
    }
}