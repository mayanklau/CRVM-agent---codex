const constant = require("../../../config/constant");
const User = require("../../models/user.js");
const UserRolesMaster = require("../../models/userRolesMaster.js");
const OTP = require("../../models/otp.js");
const loggerObj = require("../../../core/logger.js");
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const querystring = require('querystring');

const { getCurrentJwtKey } = require("../../../core/sectretKeyRoatation.js");

const otpMiddleware = require("../../../helper/otpFile.js");
const sessionInfo = require("../../models/sessionInfo.js");
const ActiveDirectory = require("activedirectory2");
const Cryptr = require("cryptr");
const cryptr = new Cryptr(constant.tokenSecurityKey.value);
const ClickwrapAgreement = require("../../models/clickwrapAgreement.js");
const SupportAgreement = require("../../models/supportAgreement.js");
const OTPLimit = require("../../models/otpCount.js");
const LoginCount = require("../../models/loginCount.js");
const licenseInformation = require("../../models/licenseInformation.js");
const userPasswordsModel = require("../../models/userPasswords.js");
const rbacRoles = require("../../../module/models/rbacRoles.js");
const { Op } = require("sequelize");
const CryptoJS = require("crypto-js");
const algorithm = "aes-256-cbc";
const otpFeatureFlag = JSON.parse(process.env.OTP_FEATURE_FLAG || '{}');
const crypto = require("crypto");
const key = crypto.scryptSync(constant.tokenSecurityKey.value, "salt", 32);

const encryptToken = (keyData) => {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(keyData, "utf8", "hex");
  encrypted += cipher.final("hex");
  return iv.toString("hex") + ":" + encrypted;
};

const decryptKey = (encryptedKey) => {
  const [ivHex, encryptedData] = encryptedKey.split(":");
  const iv = Buffer.from(ivHex, "hex");
  const decipher = crypto.createDecipheriv(algorithm, key, iv);
  let decrypted = decipher.update(encryptedData, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
};

function maskPassword(password) {
  return "*".repeat(password.length);
}
/* login user function */

exports.loginUser = async (req, res, next) => {
  let { email_id, password } = req.body;
  try {
    if (!email_id || !password) {
      return res.status(422).json({ message: "Invalid input" });
    }

    const bytes = CryptoJS.AES.decrypt(password, process.env.PASS_KEY);
    const decryptedPassword = bytes.toString(CryptoJS.enc.Utf8);

    email_id = email_id.toLowerCase().trim();

    if (!decryptedPassword) {
      return res
        .status(422)
        .json({ message: "Decryption failed. Invalid password format." });
    }
    const hashobj = maskPassword(password);
    loggerObj.writeLogInfo("loginUser", "User login attempt", {
      email_id,
      password: hashobj,
    });

    const userObj = await User.findOne({
      where: { EmailId: { [Op.eq]: email_id }, IsActive: 1 },
      attributes: ["Id", "Password", "RoleId", "IsFirstLogin","UserExpirationDate"],
    });

    if (!userObj) {
      loggerObj.writeLogInfo("loginUser", "Invalid Credentials", { email_id });
      return res.status(401).json({ message: "Invalid Credentials" });
    }

    if(!userObj.UserExpirationDate || new Date() > new Date(userObj.UserExpirationDate)){
      loggerObj.writeLogInfo("loginUser", "User Expired", { email_id });
      return res.status(401).json({ message: "User Expired , Please contact Administrator" });
    } 

    const loginAttempt = await LoginCount.findOne({
      where: { UserId: { [Op.eq]: userObj.Id } },
      attributes: ["LoginAttempts", "LastLoginAttemptTime", "IsActive"],
    });

    if (loginAttempt && !loginAttempt.IsActive) {
      const now = new Date();
      const lastAttempt = new Date(loginAttempt.LastLoginAttemptTime);
      const timeDiff = (now - lastAttempt) / (1000 * 60 * 60);

      if (timeDiff >= 1) {
        await LoginCount.update(
          {
            LoginAttempts: 0,
            LastLoginAttemptTime: new Date(),
            IsActive: true,
          },
          { where: { UserId: { [Op.eq]: userObj.Id } } }
        );
      } else {
        loggerObj.writeLogInfo(
          "loginUser",
          `User with email ${email_id} is locked. Login attempt blocked.`
        );
        return res
          .status(401)
          .json({ message: "User is locked. Try again after 1 hour." });
      }
    }

    const isPasswordValid = await bcrypt.compare(
      decryptedPassword,
      userObj.Password
    );

    if (!isPasswordValid) {
      if (loginAttempt) {
        let updatedAttempts = loginAttempt.LoginAttempts + 1;
        let isActive = loginAttempt.IsActive;

        if (updatedAttempts >= 3) {
          isActive = 0;
          loggerObj.writeLogInfo(
            "loginUser",
            `User with email ${email_id} is locked due to 3 failed attempts.`
          );
        }

        await LoginCount.update(
          {
            LoginAttempts: updatedAttempts,
            LastLoginAttemptTime: new Date(),
            IsActive: isActive,
          },
          { where: { UserId: { [Op.eq]: userObj.Id } } }
        );
      } else {
        await LoginCount.create({
          UserId: userObj.Id,
          LoginAttempts: 1,
          LastLoginAttemptTime: new Date(),
          IsActive: 1,
        });
      }

      loggerObj.writeLogInfo("loginUser", "Invalid Credentials", { email_id });
      return res.status(401).json({ message: "Invalid Credentials" });
    }

    if (loginAttempt) {
      await LoginCount.update(
        { LoginAttempts: 0, LastLoginAttemptTime: new Date(), IsActive: true },
        { where: { UserId: { [Op.eq]: userObj.Id } } }
      );
    }

    const passwordRecord = await userPasswordsModel.findOne({
      where: { UserId: { [Op.eq]: userObj.Id }, IsActive: 1 },
      order: [["CreatedDate", "DESC"]],
      attributes: ["Id", "CreatedDate"],
    });

    if (passwordRecord) {
      const passwordExpiryDate = new Date(passwordRecord.CreatedDate);
      passwordExpiryDate.setDate(passwordExpiryDate.getDate() + 60);

      if (new Date() > passwordExpiryDate) {
        userPasswordsModel
          .update(
            { IsActive: 0 },
            { where: { Id: { [Op.eq]: passwordRecord.Id } } }
          )
          .then(() =>
            loggerObj.writeLogInfo(
              "loginUser",
              "(Login failure) User password expired",
              { email_id }
            )
          )
          .catch((error) =>
            loggerObj.writeLogError(
              "loginUser",
              "Failed to update password status",
              error
            )
          );
        return res
          .status(422)
          .json({
            message: "Your password has expired. Please change your password.",
          });
      }
    }

    
    const licenseInfo = await licenseInformation.findOne({
      attributes: ["LicenseExpiryDate"],
    });

    if (!licenseInfo || new Date() > new Date(licenseInfo.LicenseExpiryDate)) {
      loggerObj.writeLogInfo("loginUser", "License expired", { email_id });
      return res
        .status(422)
        .json({ message: "Your license has expired. Please renew it." });
    }

    let otpIntegration =
      constant.otpIntegration[email_id] != undefined
        ? constant.otpIntegration[email_id]
        : 1;

    if (otpIntegration) {
      loggerObj.writeLogInfo("GenerateOtp", "OTP sent successfully", {
        email_id,
        hashobj,
      });
      otpMiddleware.generateAndSendOTP(req, res, next);
      return res.status(201).json({
        message: "OTP sent to email",
        userId: userObj.Id,
        emailId: email_id,
        ...(userObj.IsFirstLogin === 1 && {
          agreementStatus: "Agreement status pending",
        }),
      });
    }

    const role = await rbacRoles.findOne({
      where: { Id: { [Op.eq]: userObj.RoleId } },
      attributes: ["RoleName"],
    });

    let jwtSecretKey = await getCurrentJwtKey();
    const token = jwt.sign(
      { Id: userObj.Id, RoleId: userObj.RoleId, EmailId: userObj.EmailId },
      jwtSecretKey,
      { expiresIn: constant.auth.expiryTime }
    );
    let encryptedToken = encryptToken(token);
    const useragent = JSON.stringify(req.headers["user-agent"]);
    const clientip =
      req.headers["x-forwarded-for"] || req.connection.remoteAddress;

    sessionInfo.create({
      UserId: userObj.Id,
      Token: encryptedToken,
      UserAgent: useragent,
      ClientIp: clientip,
    });
    loggerObj.writeLogInfo("loginUser", "Successful Login", {
      email_id,
      hashobj,
    });

    return res.status(200).json({
      message: "Successful Login",
      token: encryptedToken,
      userId: userObj.Id,
      roleId: userObj.RoleId,
      roleName: role ? role.RoleName : null,
      isFirstPwdChange: userObj.IsFirstPwdChange,
      ...(userObj.IsFirstLogin === 1 && {
        agreementStatus: "Agreement status pending",
      }),
    });
  } catch (error) {
    loggerObj.writeLogError(
      "loginUser",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.acceptClickwrapAgreement = async (req, res) => {
  try {
    let { user_id, confirmation } = req.body;

    if (!/^\d+$/.test(user_id)) {
      return res.status(422).json({ message: "Invalid user ID" });
    }
    user_id = parseInt(user_id, 10);

    if (
      !confirmation ||
      typeof confirmation !== "string" ||
      confirmation.trim().length < 2
    ) {
      return res.status(422).json({ message: "Invalid confirmation input" });
    }
    confirmation = confirmation.trim();

    let updateRequest = {
      UserId: user_id,
      Confirmation: confirmation,
      CreatedDate: new Date(),
      UpdatedDate: new Date(),
    };

    // Secure insertion to prevent SQL injection
    await ClickwrapAgreement.create(updateRequest);

    // Securely check agreements and update user status
    await checkAgreementsAndUpdateUser(user_id);

    return res.status(200).json({ message: "Clickwrap agreement accepted" });
  } catch (error) {
    console.error("Error:", error);
    loggerObj.writeLogError(
      "acceptClickwrapAgreement",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );
    return res.status(500).json({ error: "Internal server error" });
  }
};

exports.acceptSupportAgreement = async (req, res) => {
  try {
    let { user_id, confirmation } = req.body;

    // Validate user_id
    if (!/^\d+$/.test(user_id)) {
      return res.status(422).json({ message: "Invalid user ID" });
    }
    user_id = parseInt(user_id, 10);

    // Validate confirmation input
    if (
      !confirmation ||
      typeof confirmation !== "string" ||
      confirmation.trim().length < 2
    ) {
      return res.status(422).json({ message: "Invalid confirmation input" });
    }
    confirmation = confirmation.trim();

    let updateRequest = {
      UserId: user_id,
      Confirmation: confirmation,
      CreatedDate: new Date(),
      UpdatedDate: new Date(),
    };

    // Secure insertion to prevent SQL injection
    await SupportAgreement.create(updateRequest);

    // Securely check agreements and update user status
    await checkAgreementsAndUpdateUser(user_id);

    return res.status(200).json({ message: "Support agreement accepted" });
  } catch (error) {
    console.error("Error:", error);
    loggerObj.writeLogError(
      "acceptSupportAgreement",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );
    return res.status(500).json({ error: "Internal server error" });
  }
};

async function checkAgreementsAndUpdateUser(user_id) {
  try {
    // Validate user_id
    if (!/^\d+$/.test(user_id)) {
      throw new Error("Invalid user ID");
    }
    user_id = parseInt(user_id, 10);

    // Fetch agreements securely
    const [clickwrapAgreement, supportAgreement] = await Promise.all([
      ClickwrapAgreement.findOne({
        where: { UserId: { [Op.eq]: user_id }, Confirmation: "yes" },
      }),
      SupportAgreement.findOne({
        where: { UserId: { [Op.eq]: user_id }, Confirmation: "yes" },
      }),
    ]);

    if (clickwrapAgreement && supportAgreement) {
      await User.update(
        { IsFirstLogin: 0 },
        { where: { Id: { [Op.eq]: user_id } } }
      );
      loggerObj.writeLogInfo(
        "checkAgreementsAndUpdateUser",
        "Both agreements accepted. Updated IsFirstLogin.",
        { user_id }
      );
    } else {
      if (clickwrapAgreement) {
        loggerObj.writeLogInfo(
          "checkAgreementsAndUpdateUser",
          "Clickwrap agreement accepted.",
          { user_id }
        );
      }
      if (supportAgreement) {
        loggerObj.writeLogInfo(
          "checkAgreementsAndUpdateUser",
          "Support agreement accepted.",
          { user_id }
        );
      }
    }
  } catch (error) {
    loggerObj.writeLogError(
      "checkAgreementsAndUpdateUser",
      error.message || "",
      error.statusCode || 500,
      error.stack || ""
    );
  }
}

exports.resendOTP = async (req, res, next) => {
  let { email_id, user_id } = req.body;

  try {
    if (!/^\d+$/.test(user_id) || typeof email_id !== "string") {
      return res.status(422).json({ message: "Invalid input format" });
    }
    user_id = parseInt(user_id, 10);
    email_id = email_id.trim().toLowerCase();

    let otpLimit = await OTPLimit.findOne({
      where: { UserId: { [Op.eq]: user_id } },
    });
    if (otpLimit && !otpLimit.IsActive) {
      loggerObj.writeLogInfo("resendOTP", "User is locked", { email_id });
      return res
        .status(401)
        .json({ message: "User is locked. Please try again later." });
    }

    let userObj = await User.findOne({
      where: {
        EmailId: { [Op.eq]: email_id },
        Id: { [Op.eq]: user_id },
        IsActive: 1,
      },
    });
    if (!userObj) {
      loggerObj.writeLogInfo("resendOTP", "Invalid Credentials", {
        email_id,
        user_id,
      });
      return res.status(401).json({ message: "Invalid Credentials" });
    }

    let [otpLimitRecord, created] = await OTPLimit.findOrCreate({
      where: { UserId: { [Op.eq]: user_id } },
      defaults: {
        OtpResendAttempts: 0,
        LastAttemptTime: new Date(),
        IsActive: true,
      },
    });

    const now = new Date();
    const timeDiff = (now - otpLimitRecord.LastAttemptTime) / 1000;

    if (
      otpLimitRecord.OtpResendAttempts >= 3 &&
      timeDiff < 3600 &&
      otpLimitRecord.IsActive
    ) {
      loggerObj.writeLogInfo("resendOTP", "Resend limit exceeded", {
        email_id,
      });
      return res
        .status(401)
        .json({ message: "Resend limit exceeded. Please try again later." });
    }

    if (timeDiff >= 3600) {
      otpLimitRecord.OtpResendAttempts = 0;
      otpLimitRecord.IsActive = true;
    }

    otpLimitRecord.OtpResendAttempts += 1;
    otpLimitRecord.LastAttemptTime = now;

    if (otpLimitRecord.OtpResendAttempts >= 3) {
      otpLimitRecord.IsActive = false;
      setTimeout(async () => {
        await OTPLimit.update(
          { IsActive: true, OtpResendAttempts: 0 },
          { where: { UserId: { [Op.eq]: user_id } } }
        );
      }, 300000);
    }

    await otpLimitRecord.save();
    await OTP.update(
      { IsActive: 0 },
      { where: { UserId: { [Op.eq]: user_id } } }
    );

    await otpMiddleware.generateAndSendOTP(req, res, next);
    loggerObj.writeLogInfo("resendOTP", "OTP resent successfully", {
      email_id,
    });

    return res
      .status(201)
      .json({
        message: "OTP sent to email",
        userId: user_id,
        emailId: email_id,
      });
  } catch (error) {
    loggerObj.writeLogError(
      "resendOTP",
      error.message,
      error.statusCode || 500,
      error.stack || ""
    );
    return res.status(500).json({ error: "Internal server error" });
  }
};

/* login user function */
exports.loginNew = async (req, res, next) => {
  let { email_id } = req.body;
  try {
    // Initialize Active Directory connection
    const ad = new ActiveDirectory({
      url: "ldap://vm7-win-server-2019.sample.ey.com", // Replace with your domain controller
      baseDN: "dc=sample,dc=ey,dc=com", // Replace with your domain DN
      username: "vijay@sample.ey.com", // Replace with your AD username
      password: "Project@123",
    });
    // Check if email is present
    if (!email_id) {
      return res.status(422).json({
        message: "Validation error.",
        errors: { key: "email_id", message: "Email id is mandatory." },
      });
    }

    // Query Active Directory to verify email
    await ad.findUser(email_id, async (err, user) => {
      if (err) {
        console.error("Error querying Active Directory:", err);
        let msg = err.message ? err.message : "";
        return res.status(500).json({ error: `Internal server error ${msg}` });
      }

      // If user not found in Active Directory
      if (!user) {
        console.error("User not found in Active Directory");
        return res.status(404).json({ error: "Invalid Credential" });
      } else {
        let payload = {
          Id: 4,
          EmailId: email_id,
        };
        let username = email_id.split("@")[0];
        let jwtSecretKey = await getCurrentJwtKey();
        const token = jwt.sign(payload, jwtSecretKey, {
          expiresIn: constant.auth.expiryTime,
        });

        let encryptedToken = encryptToken(token);
        const useragent = JSON.stringify(req.headers["user-agent"]);
        const clientip =
          req.headers["x-forwarded-for"] || req.connection.remoteAddress;

        sessionInfo.create({
          UserId: userObj.Id,
          Token: encryptedToken,
          UserAgent: useragent,
          ClientIp: clientip,
        });
        loggerObj.writeLogInfo("loginUser", "Successful Login", req.body);

        return res
          .status(200)
          .json({
            message: "Successful Login",
            token: encryptedToken,
            username: username,
            roleId: 3,
            roleName: "dashboard-access-user",
            redirectUrl:
              "https://vm7-win-server-2019.sample.ey.com/adfs/ls/idpinitiatedsignon",
          });
      }
    });
  } catch (error) {
    //console.log("error is:" + error);
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    // Write error in log file
    loggerObj.writeLogError(
      "loginNew",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : error.message,
    });
  }
};

exports.logoutUser = async (req, res) => {
  let { user_id } = req.body;
  try {
    const encryptedToken = req.headers.authorization.split(" ")[1];
    const cryptr = new Cryptr(constant.tokenSecurityKey.value);
    const decryptedToken = decryptKey(encryptedToken);

    let jwtSecretKey = await getCurrentJwtKey();
    req.session?.destroy?.();
    res.clearCookie("connect.sid");

    jwt.verify(decryptedToken, jwtSecretKey, async (err, decoded) => {
      if (err) {
        loggerObj.writeLogInfo(
          "logoutUser",
          "Failed to verify token during logout",
          { error: err.message }
        );
        return res.status(401).json({ message: "Unauthorized" });
      } else {
        await sessionInfo.update(
          { IsActive: 0, UpdatedDate: new Date() },
          {
            where: {
              UserId: { [Op.eq]: user_id },
              Token: { [Op.eq]: encryptedToken },
              IsActive: { [Op.eq]: 1 },
            },
          }
        );
        loggerObj.writeLogInfo("logoutUser", "User logged out successfully", {
          EmailId: decoded.EmailId,
        });
        return res.status(200).json({ message: "Logged out successfully" });
      }
    });
  } catch (error) {
    loggerObj.writeLogError("logoutUser", "Error during logout", {
      error: error.message,
    });
    return res.status(500).json({ error: "Internal server error" });
  }
};

exports.confirmUserAndGenerateToken = async (req, res, next) => {
  let { email_id, confirmation } = req.body;

  try {
    email_id = email_id.toLowerCase().trim();
    if (!email_id || confirmation !== "yes") {
      return res
        .status(422)
        .json({ message: "Invalid input or confirmation not provided" });
    }

    const userObj = await User.findOne({
      where: { EmailId: { [Op.eq]: email_id }, IsActive: 1 },
      attributes: ["Id", "RoleId", "IsFirstLogin"],
    });

    if (!userObj) {
      loggerObj.writeLogInfo("confirmUser", "User not found", { email_id });
      return res.status(401).json({ message: "Invalid user" });
    }

    const role = await rbacRoles.findOne({
      where: { Id: { [Op.eq]: userObj.RoleId } },
      attributes: ["RoleName"],
    });
    const jwtSecretKey = await getCurrentJwtKey();
    const token = jwt.sign(
      { Id: userObj.Id, EmailId: userObj.EmailId },
      jwtSecretKey,
      { expiresIn: constant.auth.expiryTime }
    );
    let encryptedToken = encryptToken(token);

    const useragent = JSON.stringify(req.headers["user-agent"]);
    const clientip =
      req.headers["x-forwarded-for"] || req.connection.remoteAddress;

    sessionInfo.create({
      UserId: userObj.Id,
      Token: encryptedToken,
      UserAgent: useragent,
      ClientIp: clientip,
    });

    loggerObj.writeLogInfo(
      "confirmUser",
      "New token generated after confirmation",
      { email_id }
    );

    return res.status(200).json({
      message: "New token generated successfully",
      token: encryptedToken,
      userId: userObj.Id,
      roleId: userObj.RoleId,
      roleName: role ? role.RoleName : null,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "confirmUser",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

const config = {
  clientID: process.env.AD_CLIENT_ID,
  clientSecret: process.env.AD_CLIENT_SECRET, 
  redirectUri: process.env.AD_AUTH_REDIRECT_URI, 
  authorizationEndpoint: process.env.AD_AUTH_ENDPOINT, 
  tokenEndpoint: process.env.AD_TOKEN_ENDPOINT,
  scope: process.env.AD_SCOPE, 
};

exports.ssoLogin = async (req, res) => {
    try {
      const { email } = req.body;
  
      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email is required',
        });
      }
  
      const user = await User.findOne({ where: { EmailId: email }, attributes: ["Id", "Password", "RoleId","UserExpirationDate"], });

    if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Email not found in the system',
        });
      }
      
    if(!user.UserExpirationDate || new Date() > new Date(user.UserExpirationDate)){
      loggerObj.writeLogInfo("loginUser", "User Expired", { email });
      return res.status(401).json({ message: "User Expired , Please contact Administrator" });
    } else {
  
      const state = encodeURIComponent(JSON.stringify({ email }));
  
      const authParams = {
        response_type: 'code',
        client_id: config.clientID,
        redirect_uri: config.redirectUri,
        scope: 'openid profile email',
        prompt: 'login',
        state: state,
      };
      
      const authUrl = `${config.authorizationEndpoint}?${querystring.stringify(authParams)}`;
      loggerObj.writeLogInfo("AD AUTHORIZATION", "Redirect URL has been generated ","Email ID :",email);

        return res.status(200).json({
            message: "Redirect URL",
            authUrl: authUrl,
        });}
  
    } catch (error) {
      console.error('[ERROR] SSO login failed:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to initiate SSO login',
      });
    }
  };


exports.ssoCallback = async (req, res) => {
    const { code, state } = req.query;
  
    if (!code || !state) {
      return res.status(400).json({
        success: false,
        message: 'Authorization code or state parameter missing',
      });
    }
  
    let email;

    try {
      const parsedState = JSON.parse(decodeURIComponent(state));
      email = parsedState.email;
  
      if (!email) {
        throw new Error('Email is missing in state');
      }
    } catch (err) {
      console.error('[ERROR] Invalid state format:', err);
      return res.status(400).json({
        success: false,
        message: 'Invalid state parameter',
      });
    }
    
    try {
      const tokenResponse = await axios.post(
        config.tokenEndpoint,
        querystring.stringify({
          grant_type: 'authorization_code',
          code: code,
          redirect_uri: config.redirectUri,
          client_id: config.clientID,
          client_secret: config.clientSecret,
        }),
        {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        }
      );
  
      const { access_token, id_token } = tokenResponse.data;

    if (!access_token || !id_token) {
      return res.status(401).json({
        success: false,
        message: 'Failed to obtain access or ID token',
      });
    }

    const decodedIdToken = jwt.decode(id_token);
    const adEmail = decodedIdToken.upn;
      const user = await User.findOne({
        where: {
          EmailId: { [Op.eq]: adEmail},
          IsActive: 1,
        },
      });
  
      if (!user) {
        console.warn(`[WARN] Unauthorized access attempt by: ${email}`);
        return res.status(401).json({
          success: false,
          message: 'Unauthorized: Access denied',
        });
      }
  
      const roleObj = await rbacRoles.findOne({
        where: {
          Id: { [Op.eq]: user.RoleId },
          IsActive: 1,
        },
      });
  
      const jwtSecretKey = await getCurrentJwtKey();
      const token = jwt.sign(
        {
          EmailId: user.EmailId,
          Id: user.Id,
          RoleId: user.RoleId,
        },
        jwtSecretKey,
        { expiresIn: parseInt(process.env.AUTH_EXPIRY_TIME) }
      );
  
      const encryptedToken = encryptToken(token);
  
      const useragent = JSON.stringify(req.headers['user-agent'] || '');
      const clientip = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
  
      await sessionInfo.create({
        UserId: user.Id,
        Token: encryptedToken,
        UserAgent: useragent,
        ClientIp: clientip,
      });

      const redirectUrl = `${process.env.FRONTEND_REDIRECT_URL}?token=${encodeURIComponent(encryptedToken)}&id=${user.Id}&emailId=${user.EmailId}&roleId=${user.RoleId}&roleName=${roleObj.RoleName}`;
      res.redirect(redirectUrl);
  
    //   res.status(200).json({
    //     success: true,
    //     message: 'User authenticated successfully',
    //     token: encryptedToken,
    //     Id: user.Id,
    //     EmailId: user.EmailId,
    //     RoleId: user.RoleId,
    //     RoleName: roleObj?.RoleName || null,
    //   });
    } catch (error) {
      console.error('[ERROR] OAuth2 callback failed:', error);
      res.status(500).json({
        success: false,
        message: 'OAuth2 authentication failed',
      });
    }
};
