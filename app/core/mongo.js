const mongoose = require("mongoose");
const constant = require("../config/constant");

const connectDB = async () => {
    try {
        //const mongoURI = "mongodb+srv://username:password@cluster0-g5uz5.mongodb.net/dbname?retryWrites=true&w=majority";
        const mongoURI = constant.mongo.uri;
        const conn = await mongoose.connect(mongoURI, { useNewUrlParser: true, useUnifiedTopology: true });
        //console.log("mongo db connected");
        return conn;
    } catch (err) {
        console.error(err.message);
        //process exit in case of failure
        process.exit(1);
    }
}

module.exports = connectDB;