import { spawnSync } from 'node:child_process';
import { mkdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createConnection } from 'node:net';
const port = 27018;
const occupied = await new Promise((resolve) => {
  const socket = createConnection({ host: '127.0.0.1', port });
  socket.once('connect', () => {
    socket.end();
    resolve(true);
  });
  socket.once('error', () => resolve(false));
});
if (occupied) {
  console.error(
    'Test port 27018 is already occupied. Verify its ownership and isolation before testing; no process was changed.',
  );
  process.exitCode = 1;
} else {
  const binary =
    process.env.MONGOD_BINARY ||
    (existsSync('.tools/mongodb/bin/mongod') ? resolve('.tools/mongodb/bin/mongod') : 'mongod');
  const dir = resolve('.local/mongodb-test');
  mkdirSync(`${dir}/data`, { recursive: true });
  const result = spawnSync(
    binary,
    [
      '--bind_ip',
      '127.0.0.1',
      '--port',
      String(port),
      '--dbpath',
      `${dir}/data`,
      '--logpath',
      `${dir}/mongod.log`,
      '--pidfilepath',
      `${dir}/mongod.pid`,
      '--fork',
    ],
    { stdio: 'inherit' },
  );
  if (result.error)
    console.error(
      'MongoDB could not start. Install MongoDB or set MONGOD_BINARY to its executable.',
    );
  process.exitCode = result.status ?? 1;
}
