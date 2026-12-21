import { spawn } from 'node:child_process';
const env = {
  ...process.env,
  NODE_ENV: 'test',
  MONGODB_TEST_URI: process.env.MONGODB_TEST_URI || 'mongodb://127.0.0.1:27018/eventops_test',
};
function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: 'inherit', env });
    child.on('error', reject);
    child.on('exit', (code) =>
      code === 0 ? resolve() : reject(new Error(`Verification command failed (${code}).`)),
    );
  });
}
try {
  await run('npm', ['run', 'seed']);
  await run('npx', ['playwright', 'test', ...process.argv.slice(2)]);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
