const nodemailer = require("nodemailer");
let transporter = null;
const constant = require("../config/constant")
async function createTransporter() {
    try {
        if (!transporter) { 
            transporter = nodemailer.createTransport({
                service: "Gmail",
                host: "smtp.gmail.com",
                port: 465,
                secure: true,
                auth: {
                    user: constant.transporterauth.user,
                    pass: constant.transporterauth.pass,
                },
                tls: {
                    rejectUnauthorized: false
                }
            });
            console.log("Transporter created successfully");
        }
        return transporter; 
    } catch (error) {
        console.error("Error creating transporter:", error);
        throw new Error("Failed to create transporter");
    }
}

module.exports = { createTransporter };
