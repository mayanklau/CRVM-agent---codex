const path = require('path');
const {
  loadEnvFiles,
  resolvePort,
  validateRuntimeEnv,
} = require('./app/config/runtime');

loadEnvFiles(__dirname);

global.__basePath = `${path.resolve(__dirname)}${path.sep}`;

try {
  validateRuntimeEnv();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

const app = require('./app/app');
const config = require('./app/config/configuration');

const port = resolvePort(process.env.NODE_PORT || config.get('server:index:port'));
const server = app.listen(port, () => {
  console.log(`CRVM agent listening on port ${port}`);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use.`);
  } else {
    console.error('Unable to start the CRVM agent.', error);
  }

  process.exit(1);
});

const shutdown = (signal) => {
  console.log(`Received ${signal}. Closing CRVM agent...`);

  server.close((error) => {
    if (error) {
      console.error('Shutdown completed with errors.', error);
      process.exit(1);
    }

    console.log('CRVM agent stopped cleanly.');
    process.exit(0);
  });

  setTimeout(() => {
    console.error('Forced shutdown after timeout.');
    process.exit(1);
  }, 10_000).unref();
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

module.exports = server;

