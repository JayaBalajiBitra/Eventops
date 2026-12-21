import mongoose from 'mongoose';
import { createApp } from './app.js';
import { loadConfig, type Config } from './config.js';
import { connect } from './database.js';

function start(config: Config) {
  const server = createApp(config).listen(config.port, config.host);
  let stopping = false;
  let retry: NodeJS.Timeout | undefined;

  async function initialize() {
    try {
      await connect(config);
      console.info('Database ready.');
    } catch {
      if (stopping) return;
      console.warn('Database unavailable. Retrying.');
      await mongoose.disconnect();
      if (!stopping) retry = setTimeout(initialize, 3000);
    }
  }

  function stop() {
    if (stopping) return;
    stopping = true;
    clearTimeout(retry);
    server.close(async () => {
      await mongoose.disconnect();
    });
  }

  server.on('listening', () => {
    console.info(`EventOps API listening on http://${config.host}:${config.port}`);
    void initialize();
  });
  server.on('error', () => {
    console.error('Unable to start the API listener.');
    process.exitCode = 1;
    stop();
  });
  mongoose.connection.on('error', () => console.warn('Database connection error.'));
  process.once('SIGTERM', stop);
  process.once('SIGINT', stop);
}

try {
  start(loadConfig());
} catch {
  console.error(
    'Invalid server configuration. Check the loopback address, port, client origin and database URI.',
  );
  process.exitCode = 1;
}
