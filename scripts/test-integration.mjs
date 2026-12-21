import { spawn } from 'node:child_process';
const child = spawn('npm', ['run', 'test:integration', '--workspace', '@eventops/server'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    NODE_ENV: 'test',
    MONGODB_TEST_URI: process.env.MONGODB_TEST_URI || 'mongodb://127.0.0.1:27018/eventops_test',
  },
});
child.on('error', () => {
  console.error('Could not start integration tests.');
  process.exitCode = 1;
});
child.on('exit', (code) => {
  process.exitCode = code ?? 1;
});
