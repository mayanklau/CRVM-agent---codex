const jwt = require('jsonwebtoken');
const constant = require('../config/constant');
const jwtSecretKey = constant.auth.secretKey;
const loggerObj = require("../core/logger");
const Cryptr = require('cryptr');
const cryptr = new Cryptr(constant.tokenSecurityKey.value);
const { getCurrentJwtKey } = require("../core/sectretKeyRoatation");
const User = require("../module/models/user");
const rbacRoles = require("../module/models/rbacRoles");
const sessionInfo = require("../module/models/sessionInfo");
const algorithm = 'aes-256-cbc';
const crypto = require('crypto');
const { isArray } = require('underscore');

const key = crypto.scryptSync(constant.tokenSecurityKey.value, 'salt', 32);

const decrypttoken = (encryptedKey) => {
  const [ivHex, encryptedData] = encryptedKey.split(':');
  const iv = Buffer.from(ivHex, 'hex');
  const decipher = crypto.createDecipheriv(algorithm, key, iv);
  let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
};

exports.jwtAuthMiddleware = async (req, res, next) => {
  try {
    //console.log("Inside jwtAuthMiddleware function");
    // Log request headers for debugging
    //console.log('Request Headers:', req.headers);

    // Check for token in headers
    const bearer_token = req.headers["authorization"];

    if (!bearer_token || !bearer_token.startsWith("Bearer ")) {
      //console.log("No token or incorrect format");
      return res.status(401).json({ message: "Unauthorized: Token required" });
    }

    const token = bearer_token.split(" ")[1];
    req.token = token;
    const decryptToken = decrypttoken(token);
    const clientIP = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
    const userAgent = JSON.stringify(req.headers['user-agent']);
    let jwtSecretKey = await getCurrentJwtKey();


    jwt.verify(decryptToken, jwtSecretKey, async (err, decoded) => {
      if (err) {
        return res.status(403).json({ message: 'Failed to authenticate token' });
      }

      // Log verification status
      //console.log('Token verified');

      // Log decoded token data
      //console.log('Decoded token data:', decoded);

      // Attach decoded payload to request object
      req.user = decoded;
      let userId = decoded.Id;
      let sessionObj = await sessionInfo.findOne({
        where: { UserId: userId, Token: token, ClientIP: clientIP, UserAgent: userAgent, IsActive: 1 },
      });

      const apiPath = req.originalUrl.split('?')[0];  // Remove query parameters
      const functionName = apiPath.split('/').pop();
      // Log username and accessed API
      loggerObj.writeLogError(functionName, `API: ${req.originalUrl}, Email: ${req.user.EmailId},  Client IP: ${clientIP}`);

      console.log("sessionObj", sessionObj);
      // if (sessionObj && sessionObj.dataValues.UserId == userId) {
      //   //req.sessionObj = sessionObj[0];
      //   console.log("session object found");
      // } else {
      //   return res.status(401).json({ error: "Unauthorized: Invalid session" });
      // }
      next();
    });
  } catch (error) {
    console.error('Error in jwtAuthMiddleware:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

// exports.checkRBVMAccess = async (req, res, next) => {
//     try {
//         const userId = req.user.Id;

//         // Fetch the user from the database
//         const user = await User.findOne({ where: { Id: userId } });

//         // Check if the user has permission (Role ID 1 or 3)
//         if (user && (user.RoleId === 1 || user.RoleId === 2 || user.RoleId === 3 || user.RoleId === 4 || user.RoleId === 5 || user.RoleId === 6 || user.RoleId === 7 || user.RoleId === 8 || user.RoleId === 9 || user.RoleId === 10)) {
//             next();
//         } else {
//             // User doesn't have permission, send error response
//             return res.status(422).json({ message: 'You do not have access to perform this action' });
//         }
//     } catch (error) {
//         console.error('Error:', error);
//         return res.status(500).json({ error: 'Internal server error' });
//     }
// };

// exports.checkAdmin = async (req, res, next) => {
//     try {
//         const userId = req.user.Id;

//         const user = await User.findOne({
//             where: { Id: userId },
//             include: {
//                 model: rbacRoles,
//                 attributes: ['RoleName'],
//             },
//         });

//         if (user && user.rbac_role && user.rbac_role.RoleName === 'Admin') {
//             next();
//         } else {
//             return res.status(422).json({ message: 'You do not have access to perform this action' });
//         }
//     } catch (error) {
//         console.error('Error:', error);
//         return res.status(500).json({ error: 'Internal server error' });
//     }
// };

// exports.checkSuperAdmin = async (req, res, next) => {
//     try {
//         const userId = req.user.Id;

//         const user = await User.findOne({
//             where: { Id: userId },
//             include: {
//                 model: rbacRoles,
//                 attributes: ['RoleName'],
//             },
//         });

//         if (user && user.rbac_role && user.rbac_role.RoleName === 'SuperAdmin') {
//             return next();
//         } else {
//             return res.status(422).json({ message: 'You do not have access to perform this action' });
//         }
//     } catch (error) {
//         console.error('Error:', error);
//         return res.status(500).json({ error: 'Internal server error' });
//     }
// };

// exports.checkAdminSuperAdmin = async (req, res, next) => {
//     try {
//         const userId = req.user.Id;

//         const user = await User.findOne({
//             where: { Id: userId },
//             include: {
//                 model: rbacRoles,
//                 attributes: ['RoleName'],
//             },
//         });

//         if (user && user.rbac_role && (user.rbac_role.RoleName === 'Admin' || user.rbac_role.RoleName === 'SuperAdmin')) {
//             return next();
//         } else {
//             return res.status(422).json({ message: 'You do not have access to perform this action' });
//         }
//     } catch (error) {
//         console.error('Error:', error);
//         return res.status(500).json({ error: 'Internal server error' });
//     }
// };

exports.checkValidUser = async (req, res, next) => {
  try {
    const userId = req.user.Id;
    // Fetch the user from the database
    const user = await User.findOne({ where: { Id: userId, IsActive: 1 } });
    if (user && user.RoleId != null) {
      next();
    } else {
      return res.status(422).json({ message: 'You do not have access to perform this action' });
    }
  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

exports.checkRole = (requiredRoles) => {
  return async (req, res, next) => {
    try {
      const ROLES = await rbacRoles.findAll({
        attributes: ['Id', 'RoleName']
      });
      const userId = req.user.Id;

      const user = await User.findOne({
        where: { Id: userId, IsActive: 1 },
        include: {
          model: rbacRoles,
          attributes: ['RoleName'],
        },
      });

      if (!user || !user.rbac_role) {
        return res.status(403).json({ message: 'Access denied. User not found or inactive.' });
      }

      const userRole = user.rbac_role.RoleName;

      if (Array.isArray(requiredRoles)) {
        if (!requiredRoles.includes(userRole)) {
          return res.status(403).json({ message: 'Access denied. Insufficient privileges.' });
        }
      } else if (userRole !== requiredRoles) {
        return res.status(403).json({ message: 'Access denied. Insufficient privileges.' });
      }

      req.user.role = userRole;
      next();
    } catch (error) {
      console.error('Role check error:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  };
};


