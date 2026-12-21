import mongoose from 'mongoose';
import type { Config } from './config.js';
import { Department, Incident } from './models.js';

export function assertDatabase(config: Config) {
  const { host, port, name, readyState } = mongoose.connection;
  if (
    readyState !== 1 ||
    host !== config.host ||
    port !== config.mongoPort ||
    name !== config.database
  ) {
    throw new Error('Refusing to use an unexpected database connection.');
  }
}

let prepared: Config | undefined;
export function assertReady() {
  if (!prepared) throw new Error('Database is not ready.');
  assertDatabase(prepared);
}

export async function connect(config: Config) {
  prepared = undefined;
  await mongoose.connect(config.uri, {
    directConnection: true,
    serverSelectionTimeoutMS: 1800,
    connectTimeoutMS: 1800,
    socketTimeoutMS: 5000,
    retryWrites: false,
  });
  // No implicit collection or index creation. Inspect the resolved connection first.
  assertDatabase(config);
  await Department.createIndexes();
  await Incident.createIndexes();
  prepared = config;
}

const departments = [
  ['Operations', 'Coordinates site activity and incident routing.'],
  ['Technical', 'Handles equipment and technical faults.'],
  ['Security', 'Coordinates access and crowd management.'],
  ['Hospitality', 'Coordinates guest support.'],
  ['Logistics', 'Coordinates supplies and transport.'],
  ['Finance', 'Handles event spending queries.'],
] as const;

export async function seedDepartments(config: Config) {
  assertDatabase(config);
  const inserted = [];
  for (const [name, description] of departments) {
    const now = new Date();
    const result = await Department.updateOne(
      { name },
      {
        $setOnInsert: { name, description, createdAt: now, updatedAt: now },
      },
      { upsert: true, runValidators: true },
    );
    if (!result.acknowledged) throw new Error('Unacknowledged department seed.');
    if (result.upsertedId) inserted.push(result.upsertedId);
  }
  return { inserted, existing: departments.length - inserted.length };
}
