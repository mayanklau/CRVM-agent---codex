const config        = require('../config/configuration');
const NodeException = require("node-exceptions");
const underscore    = require("underscore");

//Services Exception
class ApplicationException extends NodeException.LogicalException {
    constructor(errorKey = "ERROR_SERVER_ERROR", messageVariables = {}) {
        super();

        const error   = config.get(`APP_MESSAGES:${errorKey}`);
        this.message  = underscore.template(error.message)(messageVariables);
        this.status   = error.statusCode;
        this.code     = error.errorCode;
        this.response = this.response || {};
    }
}

class AuthException extends ApplicationException {
    constructor() {
        super('ERROR_AUTHENTICATION');
    }
}

class DataNotFoundException extends ApplicationException {
    constructor() {
        super('ERROR_DATA_NOT_FOUND');
    }
}

class ClientConnectionTimeout extends ApplicationException {
    constructor() {
        super('ERROR_CONNECTION_TIMEOUT');
    }
}

class UnsupportedServiceActionException extends ApplicationException {
    constructor() {
        super('ERROR_UNSUPPORTED_SERVICE');
    }
}

class ClientResponseTimeout extends ApplicationException {
    constructor() {
        super('ERROR_CONNECTION_TIMEOUT');
    }
}

class ValidationErrorException extends ApplicationException {
    constructor(response = {}) {
        super("ERROR_VALIDATION");

        this.response = response;
    }
}

class FetchDataException extends ApplicationException {
    constructor(response = {}) {
        super("ERROR_FETCH_DATA");

        this.response = response;
    }
}


/*
 * Error Handler 
 */
const errorHandler = function (err, _req, res, _next) {

    //logger.error(err);

    return res.status(err.status || 500).json({
        status       : false,
        statusMessage: err.message,
        statusCode   : err.code,
        response     : err.response
    });
};


class ModuleApiErrorException extends NodeException.LogicalException {
    constructor(result = {}) {
        super();
        this.message  = result.body.statusMessage;
        this.status   = result.statusCode;
        this.code     = result.body.statusCode;
        this.response = result.body.response || {};
    }
}

/*
 * Error Handler 
 */
const unknownRouteHandler = function (req, res, next) {
    return next(new UnsupportedServiceActionException);
};

module.exports = {
    ModuleApiErrorException                     : ModuleApiErrorException,
    FetchDataException                          : FetchDataException,
    DataNotFoundException                       : DataNotFoundException,
    ClientConnectionTimeout                     : ClientConnectionTimeout,
    UnsupportedServiceActionException           : UnsupportedServiceActionException,
    ClientResponseTimeout                       : ClientResponseTimeout,
    ValidationErrorException                    : ValidationErrorException,
    AuthException                               : AuthException,
    errorHandler                                : errorHandler,
    unknownRouteHandler                         : unknownRouteHandler
};
