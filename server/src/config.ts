import { existsSync } from 'node:fs';
import { z } from 'zod';

const localPort = z
  .string()
  .regex(/^[1-9]\d{0,4}$/)
  .transform(Number)
  .pipe(z.number().max(65535));
const origin = z.string().refine((value) => {
  const port = /^http:\/\/127\.0\.0\.1:(\d+)$/.exec(value)?.[1];
  return localPort.safeParse(port).success;
});

const settings = z.object({
  HOST: z.literal('127.0.0.1').default('127.0.0.1'),
  PORT: localPort.default(3000),
  CLIENT_ORIGIN: origin.default('http://127.0.0.1:5173'),
  NODE_ENV: z.enum(['development', 'test']).default('development'),
});

export function parseConfig(env: NodeJS.ProcessEnv) {
  const values = settings.parse(env);
  const test = values.NODE_ENV === 'test';
  const database = test ? 'eventops_test' : 'eventops_dev';
  const mongoPort = test ? 27018 : 27017;
  const uri = test ? env.MONGODB_TEST_URI : env.MONGODB_URI;
  if (uri !== `mongodb://127.0.0.1:${mongoPort}/${database}`) {
    throw new Error(`Set the dedicated loopback URI for ${database}.`);
  }
  return {
    host: values.HOST,
    port: values.PORT,
    clientOrigin: values.CLIENT_ORIGIN,
    database,
    mongoPort,
    uri,
  } as const;
}

export type Config = ReturnType<typeof parseConfig>;

export function loadConfig() {
  const file = new URL('../../.env', import.meta.url);
  if (existsSync(file)) process.loadEnvFile(file);
  return parseConfig(process.env);
}
