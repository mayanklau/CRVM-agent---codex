const mongoose = require("mongoose");
const constant = require("../config/constant");
const logger = require('./logger');
// const connectDB = async () => {
//     try {
//         const conn = await mongoose.connect(`mongodb://${constant.MongoDB_CREDS.host}:${constant.MongoDB_CREDS.port}/${constant.MongoDB_CREDS.dbName}`, { useNewUrlParser: true, useUnifiedTopology: true }).connection;
//         console.log("MongoDB Connected");
//         return conn;
//     } catch (err) {
//         console.error('Error connecting to the MongoDB database:', err);
//         //process exit in case of failure
//         process.exit(1);
//     }
// }
mongoose
    .connect(`mongodb://${constant.MongoDB_CREDS.host}:${constant.MongoDB_CREDS.port}/${constant.MongoDB_CREDS.dbName}`, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => {
        //console.log('MongoDB Connection has been established successfully.');
        logger.writeLogInfo('MongoDB Connection has been established successfully.');
    })
    .catch((err) => {
        //console.log('Unable to connect to the MongoDB database', err);
        logger.writeLogError('Unable to connect to the MongoDB database:', err);
    })
module.exports = mongoose;