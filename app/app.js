const express = require('express');
const app = express();
const bodyParser = require("body-parser");
const exception = require("./config/exception");
const {
  getSessionCookieConfig,
  getSessionSecret,
  isProduction,
  parseAllowedOrigins,
  shouldEnableCsp,
  validateRuntimeEnv,
} = require('./config/runtime');
const jwtFile = require("../app/helper/jwtFile");
const loginController = require("./module/controller/login/loginController");
const loginValidation = require("./module/controller/login/validation");
const otpMiddleware = require("./helper/otpFile"); // Import OTP middleware
const cors = require("cors");
const helmet = require("helmet");
const session = require('express-session');
//connectDB();
/*const sslOptions = {
  key: fs.readFileSync("./client/nginxConfigFile/server.key"),
  cert: fs.readFileSync("./client/nginxConfigFile/server.crt"),
};*/

validateRuntimeEnv({ failOnMissing: false });

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.locals.startedAt = new Date().toISOString();

app.use(
  session({
    name: process.env.SESSION_COOKIE_NAME || 'crvm.sid',
    secret: getSessionSecret(),
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: getSessionCookieConfig(),
  })
);

app.use(helmet());
app.use(
  helmet.hsts({
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  })
);

if (shouldEnableCsp()) {
  app.use(
    helmet.contentSecurityPolicy({
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        objectSrc: ["'none'"],
        imgSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"],
        fontSrc: ["'self'", 'data:'],
        upgradeInsecureRequests: isProduction() ? [] : null,
      },
    })
  );
}

app.use(helmet.noSniff());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use((req, res, next) => {
  res.setHeader(
    "Cache-Control",
    "no-store, no-cache, must-revalidate, proxy-revalidate"
  );
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
  next();
});

const allowedOrigins = parseAllowedOrigins();

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.length === 0 && !isProduction()) {
        return callback(null, true);
      }
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      } else {
        return callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

app.get("/", (req, res) => {
  res.json({
    service: 'crvm-agent',
    status: 'ok',
    uptimeSeconds: Math.round(process.uptime()),
  });
});

app.get('/healthz', (req, res) => {
  res.status(200).json({
    service: 'crvm-agent',
    status: 'ok',
    uptimeSeconds: Math.round(process.uptime()),
    startedAt: req.app.locals.startedAt,
  });
});

app.get('/readyz', (req, res) => {
  res.status(200).json({
    service: 'crvm-agent',
    status: 'ready',
    environment: process.env.NODE_ENV || 'development',
    startedAt: req.app.locals.startedAt,
  });
});
/*
 * @description Middlewares for parsing body
 */
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.post("/login", loginValidation.fieldsValidation, loginController.loginUser);
app.post("/ad-login",  loginController.ssoLogin);
app.get("/ad-login-callback",  loginController.ssoCallback);
app.post("/confirmation", loginController.confirmUserAndGenerateToken);
app.post("/login-new", loginController.loginNew);
app.post(
  "/accept-clickwrap-agreement",
  loginController.acceptClickwrapAgreement,
  loginValidation.validateAgreement
);
app.post(
  "/accept-support-agreement",
  loginController.acceptSupportAgreement,
  loginValidation.validateAgreement
);
app.post("/verify-otp", otpMiddleware.verifyOTPAndLogin);
app.post("/logout", loginController.logoutUser);
app.post(
  "/resend-otp",
  loginController.resendOTP,
  loginValidation.validateResendOTP
);

app.use(jwtFile.jwtAuthMiddleware, (req, res, next) => {
  next();
});

/*
 * Injecting all dependencies Modules + common libs
 */
require("../app/core/dependency")(app);

/*
 * @description Catch 404 error if no route found
 */
app.use(exception.unknownRouteHandler);

/*
 * @description Error handler
 */
app.use(exception.errorHandler);
/*https.createServer(sslOptions, app).listen(443, () => {
  console.log('');
});*/

module.exports = app;
