import { randomUUID } from 'node:crypto';
import { mkdir, mkdtemp, rmdir, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { expect, test } from '@playwright/test';

test('B25: live Vite refuses harmless private filesystem sentinels', async ({ request }) => {
  const id = randomUUID();
  const name = `e2e-sentinel-${id}.txt`;
  const marker = `EventOps harmless sentinel ${id}`;
  const root = process.cwd();
  const outside = await mkdtemp(join(tmpdir(), 'eventops-e2e-'));
  const sentinels = [
    join(root, '.tools', name),
    join(root, '.local', name),
    join(root, `.env.e2e-${id}`),
    join(root, 'client', `.env.e2e-${id}`),
    join(root, 'server', 'src', name),
    join(root, 'docs', 'evidence', 'testing', name),
    join(outside, name),
  ];
  const createdFiles: string[] = [];
  const createdDirectories: string[] = [outside];
  try {
    for (const file of sentinels) {
      const created = await mkdir(dirname(file), { recursive: true });
      if (created) createdDirectories.push(created);
      await writeFile(file, marker, { flag: 'wx' });
      createdFiles.push(file);
    }
    // Read only synthetic files created above. No existing private file is requested.
    for (const file of sentinels) {
      const absolute = resolve(file).split('/').map(encodeURIComponent).join('/');
      const response = await request.get(`/@fs${absolute}`);
      expect(response.status(), `Vite filesystem request: ${file}`).not.toBe(200);
      expect((await response.text()).includes(marker)).toBe(false);
    }
    const direct = await request.get(`/.env.e2e-${id}`);
    expect(direct.status()).not.toBe(200);
    expect((await direct.text()).includes(marker)).toBe(false);
    const traversal = await request.get(
      `/@fs/${encodeURIComponent(`${root}/client/../server/src/${name}`)}`,
    );
    const traversalBody = await traversal.text();
    expect(traversalBody.includes(marker)).toBe(false);
    if (traversal.status() === 200) {
      expect(traversal.headers()['content-type']).toContain('text/html');
      expect(traversalBody.includes('id="root"')).toBe(true);
    }
  } finally {
    for (const file of createdFiles.reverse()) await unlink(file);
    for (const directory of createdDirectories.reverse()) await rmdir(directory);
  }
});
