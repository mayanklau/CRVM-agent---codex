const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

function isProduction() {
  return (process.env.NODE_ENV || 'development') === 'production';
}

function loadEnvFile(filePath, override = false) {
  if (!fs.existsSync(filePath)) {
    return false;
  }

  dotenv.config({ path: filePath, override, quiet: true });
  return true;
}

function loadEnvFiles(baseDir = process.cwd()) {
  const environment = process.env.NODE_ENV || 'development';
  const defaultEnvFile = path.join(baseDir, '.env');
  const environmentEnvFile = path.join(baseDir, `.env.${environment}`);

  const loadedFiles = [];

  if (loadEnvFile(defaultEnvFile)) {
    loadedFiles.push(defaultEnvFile);
  }

  if (environment !== 'development' && loadEnvFile(environmentEnvFile, true)) {
    loadedFiles.push(environmentEnvFile);
  }

  return loadedFiles;
}

function resolvePort(rawPort, fallback = 3005) {
  const parsedPort = Number.parseInt(rawPort, 10);

  if (Number.isInteger(parsedPort) && parsedPort > 0 && parsedPort <= 65535) {
    return parsedPort;
  }

  return fallback;
}

function parseAllowedOrigins(rawValue = process.env.ALLOWED_ORIGIN || '') {
  return rawValue
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function getSessionSecret() {
  return process.env.SESSION_SECRET || process.env.SECURITY_SCANNER_KEY || '';
}

function getSessionCookieConfig() {
  const secureCookies =
    process.env.COOKIE_SECURE === 'true' ||
    (process.env.COOKIE_SECURE !== 'false' && isProduction());

  return {
    httpOnly: true,
    secure: secureCookies,
    sameSite: secureCookies ? 'none' : 'lax',
    maxAge: 60 * 60 * 1000,
  };
}

function shouldEnableCsp() {
  return process.env.ENABLE_CSP !== 'false';
}

function getRequiredEnvironmentVariables() {
  return [
    'AUTH_SECRET_KEY',
    'PASS_KEY',
    'SECURITY_SCANNER_KEY',
    'TOKEN_SECURITY_KEY',
  ];
}

function validateRuntimeEnv({ failOnMissing = isProduction() } = {}) {
  const missingVariables = getRequiredEnvironmentVariables().filter(
    (variableName) => !process.env[variableName]
  );

  if (missingVariables.length === 0) {
    return [];
  }

  const message = `Missing required environment variables: ${missingVariables.join(', ')}`;

  if (failOnMissing) {
    throw new Error(message);
  }

  console.warn(message);
  return missingVariables;
}

module.exports = {
  getRequiredEnvironmentVariables,
  getSessionCookieConfig,
  getSessionSecret,
  isProduction,
  loadEnvFiles,
  parseAllowedOrigins,
  resolvePort,
  shouldEnableCsp,
  validateRuntimeEnv,
};
