const path = require('path');

const basePath = global.__basePath || `${path.resolve(__dirname, '../..')}${path.sep}`;
require('dotenv').config({ quiet: true });
module.exports = {
  path: {
    base: basePath,
    app: basePath + "app/",
    module: basePath + "app/module/",
    controller: basePath + "app/module/controller/",
    log: basePath + "logs/",
    helper: basePath + "helper/",
  },
  logging: {
    label: "Log",
    consoleLevel: "debug",
    fileLevel: "debug",
  },
  /*
  database: {
    dbName: process.env.DB_NAME,
    host: process.env.DB_HOST,
    password: process.env.DB_PASSWORD,
    userName: process.env.DB_USERNAME,
  },
  */
  auth: {
    secretKey: process.env.AUTH_SECRET_KEY,
    expiryTime: parseInt(process.env.AUTH_EXPIRY_TIME),
  },
  inventoryCategory: {
    software: 1,
    hardware: 2,
    cloud: 3,
  },
  otpIntegration: {
    "testeyacc03@gmail.com": 0,
  },
  transporterDetails: {
    service: process.env.TRANSPORTER_SERVICE,
    username: process.env.TRANSPORTER_USERNAME,
    password: process.env.TRANSPORTER_PASSWORD,
  },
  tokenSecurityKey: {
    value: process.env.TOKEN_SECURITY_KEY,
  },
  solrDetails: {
    host: process.env.SOLR_HOST,
    port: process.env.SOLR_PORT,
    protocol: process.env.SOLR_PROTOCOL,
    core: process.env.SOLR_CORE,
    solrUrl: process.env.SOLR_URL
  },
  assetDiscoveryDatabase: {
    dbName: process.env.ASSET_DISCOVERY_DB_NAME,
    host: process.env.ASSET_DISCOVERY_DB_HOST,
    password: process.env.ASSET_DISCOVERY_DB_PASSWORD,
    userName: process.env.ASSET_DISCOVERY_DB_USERNAME,
  },
  thresholdCytwinRiskScore: process.env.THRESHOLD_CYTWIN_RISK_SCORE,
  thresholdCytwinRiskScoreQualys: process.env.THRESHOLD_CYTWIN_RISK_SCORE_QUALYS,
  securityScannerApi: {
    secretKey: process.env.SECURITY_SCANNER_KEY
  },
  transporterauth: {
    user: process.env.TRANSPORTER_AUTH_USER,
    pass: process.env.TRANSPORTER_AUTH_PASS,
  },
  adDetails: {
    url: process.env.AD_URL,
    baseDN: process.env.AD_BASEDN,
    username: process.env.AD_USERNAME,
    password: process.env.AD_PASSWORD,
  },
  mongo: {
    uri: process.env.MONGO_URI,
  },
  ITSM_manageEngine: {
    //      token_url: "https://accounts.zoho.in/oauth/v2/token?client_id=${client_id}&client_secret=${client_secret}&grant_type=${grant_type}&refresh_token=${refresh_token}",
    client_id: process.env.ME_CLIENT_ID,
    client_secret: process.env.ME_CLIENT_SECRET,
    grant_type: process.env.ME_GRANT_TYPE,
    refresh_token: process.env.ME_REFRESH_TOKEN
  },
  ITSM_solarwinds: {
    auth_token: process.env.SOLARWINDS_AUTH_TOKEN,
  },
  ITSM_microfocus: {
    username: process.env.MICROFOCUS_USERNAME,
    password: process.env.MICROFOCUS_PASSWORD,
    tenantid: process.env.MICROFOCUS_TENANTID,
    appurl: process.env.MICROFOCUS_APP_URL
  },
  MongoDB_CREDS: {
    dbName: process.env.MONGODB_DBNAME,
    host: process.env.MONGODB_HOST,
    port: process.env.MONGODB_DBNAME
  }
  
};
