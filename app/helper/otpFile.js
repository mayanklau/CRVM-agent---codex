const nodemailer = require('nodemailer');
const OTP = require('../module/models/otp');
const User = require('../module/models/user');
const constant = require('../config/constant');
const UserRolesMaster = require("../module/models/userRolesMaster");
const rbacRoles = require("../module/models/rbacRoles");
const sessionInfo = require("../module/models/sessionInfo");
const jwt = require('jsonwebtoken');
const loggerObj = require("../core/logger");
// const jwtSecretKey = constant.auth.secretKey;
const { getCurrentJwtKey } = require("../core/sectretKeyRoatation");
const Cryptr = require('cryptr');
const cryptr = new Cryptr(constant.tokenSecurityKey.value);
const { createTransporter } = require("../core/transporter")
const { Op } = require('sequelize');
const { body, validationResult } = require('express-validator');
const algorithm = 'aes-256-cbc';
const crypto = require('crypto');
const key = crypto.scryptSync(constant.tokenSecurityKey.value, 'salt', 32);

const encryptToken = (keyData) => {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(algorithm, key, iv);
    let encrypted = cipher.update(keyData, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return iv.toString('hex') + ':' + encrypted;
};

const decryptKey = (encryptedKey) => {
    const [ivHex, encryptedData] = encryptedKey.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const decipher = crypto.createDecipheriv(algorithm, key, iv);
    let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
};



exports.generateAndSendOTP = async (req, res, next) => {
    try {
        //console.log("inside generateAndSendOTP");
        // Extract email_id from the request body
        const { email_id } = req.body;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email_id)) {
            throw new Error('Invalid email id format.');
        }

        // Find the user with the provided email_id
        const user = await User.findOne({ where: { EmailId: email_id, 'IsActive': 1 } });

        // If user is not found, throw an error
        if (!user) {
            throw new Error('Invalid credentials');
        }

        // Generate OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        console.log("otp is", otp);

        // Generate OTP expiry time
        const otpExpiryTime = new Date(Date.now() + 5 * 60 * 1000);

        // Save OTP details to the database
        await OTP.create({ UserId: user.Id, OTPCode: otp, OTPExpiryTime: otpExpiryTime });
        //console.log(" i  m here");
        sendEmail(email_id, otp);
        // Pass user data and OTP info to the next middleware
        req.userData = user;
        req.otpInfo = { otp, expiryTime: otpExpiryTime };
    } catch (error) {
        console.error('Error generating and sending OTP:', error);
        return res.status(500).json({ error: 'Failed to generate and send OTP' });
    }
};



// Middleware to verify OTP and proceed with login

exports.verifyOTPAndLogin = async (req, res, next) => {
    try {

        await body("email_id").isEmail().withMessage("Invalid email format").normalizeEmail().run(req);
        await body("otp").isNumeric().isLength({ min: 6, max: 6 }).withMessage("Invalid OTP format").run(req);

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ error: errors.array() });
        }

        const { email_id, otp } = req.body;

        const user = await User.findOne({
            where: { EmailId: { [Op.eq]: email_id }, IsActive: 1 },
            attributes: ["Id", "IsFirstPwdChange", "IsFirstLogin", "RoleId", "EmailId"]
        });

        if (!user) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        const otpRecord = await OTP.findOne({
            where: { UserId: user.Id, OTPCode: otp, IsActive: 1 },
        });
        if (!otpRecord || otpRecord.OTPExpiryTime < new Date()) {
            return res.status(401).json({ error: "OTP is invalid or expired." });
        }
        await OTP.update({ IsActive: 0 }, { where: { Id: otpRecord.Id } });
        await User.update({ LastLoginDate: new Date() }, { where: { Id: user.Id } });

        const jwtSecretKey = await getCurrentJwtKey();
        const token = jwt.sign(
            { Id: user.Id, RoleId: user.RoleId, EmailId: user.EmailId },
            jwtSecretKey,
            { expiresIn: constant.auth.expiryTime }
        );
        const encryptedToken = encryptToken(token);
        loggerObj.writeLogInfo("loginUser", "Successful Login", { email_id, token: encryptedToken });
        const useragent = JSON.stringify(req.headers['user-agent']);
        const clientip = req.headers['x-forwarded-for'] || req.connection.remoteAddress;

        sessionInfo.create({
            UserId: user.Id,
            Token: encryptedToken,
            UserAgent: useragent,
            ClientIp: clientip,
        });

        const role = await rbacRoles.findOne({ where: { Id: user.RoleId } });
        res.status(200).json({
            message: "OTP verified successfully",
            token: encryptedToken,
            userId: user.Id,
            roleId: user.RoleId,
            roleName: role ? role.dataValues.RoleName : null,
            isFirstPwdChange: user.IsFirstPwdChange,
            IsFirstLogin: user.IsFirstLogin,
        });
    } catch (error) {
        console.error("Error in verifyOTPAndLogin:", error);
        return res.status(500).json({ error: "Something went wrong. Please try again." });
    }
};



const sendEmail = async (email_id, otp) => {
    try {
        let transporter = await createTransporter();
        // Send OTP via email with styled message
        const info = transporter.sendMail({
            from: constant.transporterDetails.username,
            to: email_id,
            subject: 'EY OTP',
            html: `
                <html>
                    <head>
                        <style>
                            /* Define your styles here */
                            body {
                                font-family: Arial, sans-serif;
                                color: #333;
                            }
                            .otp-container {
                                background-color: #f0f0f0;
                                padding: 20px;
                                border-radius: 5px;
                            }
                            .otp-code {
                                font-weight: bold;
                                color: #007bff;
                            }
                        </style>
                    </head>
                    <body>
                        <div class="otp-container">
                            <p>Your One-Time-Password to access EY application is:
                            <div class="otp-code">${otp}</div>
                            <div>Note: This OTP is valid for 5 minutes.</div>
                            </p>
                        </div>
                    </body>
                </html>
            `,
        });
        //console.log("trying to send email");
    } catch (error) {
        //console.log(error);
    }
}