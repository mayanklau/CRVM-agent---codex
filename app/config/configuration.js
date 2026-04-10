const path = require('path');
const nconf = require('nconf');
const basePath = global.__basePath || `${path.resolve(__dirname, '../..')}${path.sep}`;

nconf.argv().env();
nconf.file('config', basePath + `app/config/config.json`);
nconf.file('responseMessage', basePath + 'app/config/responseMessage.json');
module.exports = nconf;
