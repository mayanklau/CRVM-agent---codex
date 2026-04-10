const Sequelize = require('sequelize');
const constant = require('../config/constant');
const logger = require('./logger');

//const DB = constant.database.dbName;
//const DB_HOST = constant.database.host;
//const DB_PASSWORD = constant.database.password;
//const DB_USERNAME = constant.database.userName;

const sequelize = new Sequelize(
    process.env.ASSET_DISCOVERY_DB_NAME,
    process.env.ASSET_DISCOVERY_DB_USERNAME,
    process.env.ASSET_DISCOVERY_DB_PASSWORD, {
    host: process.env.ASSET_DISCOVERY_DB_HOST,
    dialect: 'mysql',
    pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000,
    },
    timezone: '+05:30'
});

sequelize
    .authenticate()
    .then(() => {
        console.log('Connection has been established successfully.');
        logger.writeLogInfo('Connection has been established successfully.');
    })
    .catch((err) => {
        console.log('Unable to connect to the database', err);
        logger.writeLogError('Unable to connect to the database:', err);
    });

module.exports = sequelize;
