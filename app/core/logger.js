const constant = require('../config/constant');
const winston = require('winston');
const moment = require('moment');
const nodeEnv = process.env.NODE_ENV || 'development';

/*This will create log file*/
const logger = winston.createLogger({
  level: constant.logging.fileLevel,
  format: winston.format.json(),
  name: 'log_file',
  handleException: true,
  prettyPrint: true,
  maxSize: 52428800,
  maxFiles: 10,
  transports: [
    new winston.transports.File({ filename: constant.path.log + nodeEnv + '-' + moment().format('YYYY_MM_DD') + '.log' }),
  ],
});

/* It will write error logs*/
var writeLogError = function (name, errMsg, errStatusCode, errStack) {
  var error_json = {
    functionName: name,
    message: errMsg,
    statusCode: errStatusCode,
    stack: errStack,
    timestamp: moment().format('YYYY-MM-DD HH:mm:ss')
  }
  logger.error(error_json);
}

/* It will write info logs*/
var writeLogInfo = function (name, msg, apiResponse) {
  var info_json = {
    functionName: name,
    message: msg,
    info: apiResponse,
    timestamp: moment().format('YYYY-MM-DD HH:mm:ss')
  }
  logger.info(info_json);
}

/** Return Logger instances */
module.exports = {
  logger: logger,
  writeLogError: writeLogError,
  writeLogInfo: writeLogInfo
};