import mongoose from 'mongoose';
import { loadConfig } from './config.js';
import { connect, seedDepartments } from './database.js';

try {
  const config = loadConfig();
  await connect(config);
  const { inserted, existing } = await seedDepartments(config);
  console.info(`Departments inserted: ${inserted.length}, existing: ${existing}`);
} catch {
  console.error('Seed failed. Check loopback configuration, MongoDB and indexes.');
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
