import type { Server } from 'node:http';
import mongoose, { Types } from 'mongoose';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest';
import { createApp } from '../app.js';
import { loadConfig } from '../config.js';
import { assertDatabase, connect, seedDepartments } from '../database.js';
import { Department, Incident } from '../models.js';
import { priorities, statuses } from '../validation.js';

const config = loadConfig();
if (
  process.env.NODE_ENV !== 'test' ||
  config.database !== 'eventops_test' ||
  config.mongoPort !== 27018
) {
  throw new Error('Integration tests require a dedicated eventops_test server.');
}

const path = '/api/incidents';
const revision = 'X-Incident-Version';
const host = `127.0.0.1:${config.port}`;
const fixtureIds = new Set<string>();
const insertedDepartments: Types.ObjectId[] = [];
const expectedNames = [
  'Finance',
  'Hospitality',
  'Logistics',
  'Operations',
  'Security',
  'Technical',
];
const suffix = new Types.ObjectId().toHexString();
let server: Server;
let departmentId: string;
let otherDepartment: string;
let initiallyEmpty: boolean;
let directoryBeforeSeed: unknown;
let canClean = false;

const get = (url: string) => request(server).get(url).set('Host', host);
const post = () => request(server).post(path).set('Host', host);
const patch = (key: string) => request(server).patch(`${path}/${key}`).set('Host', host);
const remove = (key: string) => request(server).delete(`${path}/${key}`).set('Host', host);
const input = () => ({
  title: `Gate sign ${suffix}`,
  description: 'Replace the entrance sign.',
  priority: 'High',
  departmentId,
});
const snapshot = () => Incident.find().sort({ _id: 1 }).lean();
const dashboard = async () => (await get('/api/dashboard').expect(200)).body.data;

async function create(overrides: object = {}) {
  const response = await post()
    .send({ ...input(), ...overrides })
    .expect(201);
  const value = response.body.data;
  fixtureIds.add(value.id);
  expect(response.headers.location).toBe(`${path}/${value.id}`);
  return value;
}
async function update(key: string, version: number, changes: object) {
  return (await patch(key).set(revision, String(version)).send(changes).expect(200)).body.data;
}

beforeAll(async () => {
  await connect(config);
  assertDatabase(config);
  const names = (await Department.find().sort({ name: 1 })).map((item) => item.name);
  initiallyEmpty = !names.length;
  if (
    (await Incident.exists({})) ||
    (!initiallyEmpty && names.join('|') !== expectedNames.join('|'))
  ) {
    throw new Error('Refusing to repurpose an occupied test database.');
  }
  server = createApp(config).listen(0, config.host);
  canClean = true;
  directoryBeforeSeed = (await get('/api/departments').expect(200)).body.data;
  const result = await seedDepartments(config);
  insertedDepartments.push(...result.inserted);
  const directory = await Department.find().sort({ name: 1 });
  departmentId = directory[0]!._id.toHexString();
  otherDepartment = directory[1]!._id.toHexString();
});

afterEach(async () => {
  vi.restoreAllMocks();
  if (!canClean) return;
  assertDatabase(config);
  for (const id of fixtureIds) {
    await Incident.deleteOne({ _id: new Types.ObjectId(id) });
    fixtureIds.delete(id);
  }
  expect(await Incident.countDocuments()).toBe(0);
});

afterAll(async () => {
  try {
    if (canClean && insertedDepartments.length) {
      assertDatabase(config);
      if (await Incident.exists({}))
        throw new Error('Unexpected records. Leaving directory intact.');
      for (const _id of insertedDepartments) await Department.deleteOne({ _id });
    }
  } finally {
    server?.close();
    await mongoose.disconnect();
  }
});

it('B01 pings a connected database and returns no internal diagnostics', async () => {
  await get('/api/health')
    .expect('Cache-Control', 'no-store')
    .expect(200, { data: { ready: true, database: 'ready' } });
});
it('B02 never seeds on GET and re-seeds additively without replacing IDs or timestamps', async () => {
  const before = await Department.find().sort({ name: 1 }).lean();
  expect(before.map((item) => item.name)).toEqual(expectedNames);
  const directory = before.map(({ _id, name, description }) => ({
    id: _id.toHexString(),
    name,
    description,
  }));
  expect(directoryBeforeSeed).toEqual(initiallyEmpty ? [] : directory);
  expect(insertedDepartments).toHaveLength(initiallyEmpty ? 6 : 0);
  expect(await seedDepartments(config)).toEqual({ inserted: [], existing: 6 });
  expect(await Department.find().sort({ name: 1 }).lean()).toEqual(before);
  await get('/api/departments').expect(200, { data: directory });
});
it('B03 persists a normalized report and returns the exact public detail', async () => {
  const record = await create();
  const createdAt = new Date(record.createdAt);
  expect(record).toEqual({
    ...input(),
    id: expect.stringMatching(/^[\da-f]{24}$/),
    createdAt: createdAt.toISOString(),
    updatedAt: record.createdAt,
    resolvedAt: null,
    status: 'Open',
    version: 0,
    assignedTo: null,
    location: null,
    activityHistory: [{ action: 'Created', timestamp: record.createdAt }],
  });
  await get(`${path}/${record.id}`).expect(200, { data: record });
  expect(await Incident.findById(record.id).lean()).toMatchObject({
    _id: new Types.ObjectId(record.id),
    departmentId: new Types.ObjectId(departmentId),
    createdAt,
    updatedAt: createdAt,
    __v: 0,
    activityHistory: [{ action: 'Created', timestamp: createdAt }],
  });
});
it('B04 accepts exact text limits and rejects missing, blank or excessive text', async () => {
  const maxima = {
    title: 't'.repeat(120),
    description: 'd'.repeat(2000),
    assignedTo: 'a'.repeat(80),
    location: 'l'.repeat(120),
  };
  expect(await create(maxima)).toMatchObject(maxima);
  const before = await snapshot();
  for (const [key, value] of Object.entries(maxima)) {
    const invalid: unknown[] = [value + 'x'];
    if (key === 'title' || key === 'description') invalid.push(null, '  ', undefined);
    for (const bad of invalid) {
      const response = await post()
        .send({ ...input(), [key]: bad })
        .expect(400);
      expect(response.body.error.fields[key]).toBeTruthy();
    }
  }
  await post()
    .send({ ...input(), title: '🎵'.repeat(61) })
    .expect(400);
  expect(await snapshot()).toEqual(before);
});
it('B05 trims labels, clears blank and null inputs and keeps omitted labels', async () => {
  const row = await create({
    title: '  Alert ',
    description: '  Text ',
    assignedTo: ' Crew ',
    location: ' Hall ',
  });
  expect(row).toMatchObject({
    title: 'Alert',
    description: 'Text',
    assignedTo: 'Crew',
    location: 'Hall',
  });
  expect(await update(row.id, 0, { assignedTo: '  ' })).toMatchObject({
    assignedTo: null,
    location: 'Hall',
  });
  expect(await update(row.id, 1, { location: null })).toMatchObject({
    assignedTo: null,
    location: null,
  });
});
it('B06 refuses wrong case, missing priority and null status', async () => {
  for (const values of [
    { priority: 'high' },
    { priority: undefined },
    { status: 'open' },
    { status: null },
  ]) {
    await post()
      .send({ ...input(), ...values })
      .expect(400);
  }
});
it('B07 verifies references before writes and stores department changes as hex history', async () => {
  const row = await create({ departmentId: departmentId.toUpperCase() });
  const before = await snapshot();
  await post()
    .send({ ...input(), departmentId: undefined })
    .expect(400);
  for (const bad of ['malformed', 'z'.repeat(24), new Types.ObjectId().toHexString(), null]) {
    await post()
      .send({ ...input(), departmentId: bad })
      .expect(400);
    await patch(row.id).set(revision, '0').send({ departmentId: bad }).expect(400);
  }
  expect(await snapshot()).toEqual(before);
  const changed = await update(row.id, 0, { departmentId: otherDepartment });
  expect(changed.departmentId).toBe(otherDepartment);
  expect(changed.activityHistory[1]).toMatchObject({
    field: 'departmentId',
    previousValue: departmentId,
    newValue: otherDepartment,
  });
});
it('B08 distinguishes invalid IDs from absent resources', async () => {
  for (const [id, status] of [
    ['x', 400],
    ['z'.repeat(24), 400],
    [new Types.ObjectId().toHexString(), 404],
  ] as const) {
    await get(`${path}/${id}`).expect(status);
    await patch(id).set(revision, '0').send({ priority: 'Low' }).expect(status);
    await remove(id).set(revision, '0').expect(status);
  }
});
it('B09 orders ties by descending ID, counts before pagination and permits empty late pages', async () => {
  const ids: string[] = [];
  const now = new Date();
  for (let i = 0; i < 3; i++) {
    const { id } = await create();
    ids.push(id);
    await Incident.collection.updateOne(
      { _id: new Types.ObjectId(id) },
      { $set: { createdAt: now } },
    );
  }
  const page1 = (await get(path + '?limit=2').expect(200)).body;
  const page2 = (await get(path + '?limit=2&page=2').expect(200)).body;
  expect(page1.meta).toEqual({ page: 1, limit: 2, total: 3, totalPages: 2 });
  expect([...page1.data, ...page2.data].map((row) => row.id)).toEqual(ids.sort().reverse());
  expect(Object.keys(page1.data[0]).sort()).toEqual([
    'createdAt',
    'departmentId',
    'id',
    'priority',
    'status',
    'title',
    'updatedAt',
  ]);
  await get(path + '?page=10000&limit=50').expect(200, {
    data: [],
    meta: { page: 10000, limit: 50, total: 3, totalPages: 1 },
  });
  expect((await get(path)).body.meta).toEqual({ page: 1, limit: 20, total: 3, totalPages: 1 });
});
it('B10 intersects literal title and description search with every exact filter', async () => {
  const spec = { title: 'Lost TOKEN', status: 'In Progress' };
  const first = await create(spec);
  const second = await create({ status: spec.status, description: 'ToKen' });
  await create({ ...spec, priority: 'Low' });
  await create({ ...spec, departmentId: otherDepartment });
  await create({ ...spec, status: 'Open' });
  await create({ status: spec.status });
  const url =
    path + `?q=%20token%20&departmentId=${departmentId}&priority=High&status=In%20Progress&limit=1`;
  const one = (await get(url).expect(200)).body;
  expect(one.meta).toEqual({ page: 1, limit: 1, total: 2, totalPages: 2 });
  expect(one.data[0].id).toBe(second.id);
  expect((await get(url + '&page=2')).body.data[0].id).toBe(first.id);
  for (const query of ['q=no-matches', 'departmentId=' + new Types.ObjectId().toHexString()]) {
    await get(path + '?' + query).expect(200, {
      data: [],
      meta: { page: 1, limit: 20, total: 0, totalPages: 0 },
    });
  }
});
it('B11 treats regex punctuation as literal text', async () => {
  const q = '.*+?^$()[]{}|\\';
  const { id } = await create({ title: 'Search ' + q });
  await create();
  const result = (await get(path + '?q=' + encodeURIComponent(q)).expect(200)).body;
  expect(result.data.map((row: { id: string }) => row.id)).toEqual([id]);
});
it('B11 rejects duplicate parameters, operators, unsupported sort, and invalid page bounds', async () => {
  for (const query of [
    'q=x&q=x',
    'q=' + 'a'.repeat(101),
    'q[$ne]=x',
    'q[]=x',
    'sort=id',
    '__proto__=x',
    'priority=high',
    'status=bad',
    'departmentId=bad',
    'limit=51',
    'page=10001',
    'limit=0',
    'page=-1',
    'page=2.5',
    'page=01',
    'limit=1e1',
  ]) {
    await get(path + '?' + query).expect(400);
  }
});
it('B12 saves two changes with one timestamp, one increment and no unchanged fields', async () => {
  const row = await create();
  const changed = await update(row.id, 0, {
    status: 'Resolved',
    priority: 'Critical',
    title: row.title,
  });
  expect(changed.version).toBe(1);
  expect(changed.resolvedAt).toBe(changed.updatedAt);
  expect(changed.activityHistory).toEqual([
    ...row.activityHistory,
    {
      action: 'Updated',
      timestamp: changed.updatedAt,
      field: 'priority',
      previousValue: 'High',
      newValue: 'Critical',
    },
    {
      action: 'Updated',
      timestamp: changed.updatedAt,
      field: 'status',
      previousValue: 'Open',
      newValue: 'Resolved',
    },
  ]);
  const stored = await Incident.findById(row.id).lean();
  expect(stored?.activityHistory).toHaveLength(3);
  expect(stored?.__v).toBe(1);
});
it('B13 initializes a resolved incident with exactly one creation event', async () => {
  const row = await create({ status: 'Resolved' });
  expect(row.resolvedAt).toBe(row.createdAt);
  expect(row.activityHistory).toEqual([{ action: 'Created', timestamp: row.createdAt }]);
});
it.each(['Open', 'In Progress'])(
  'B14 clears resolution on reopening to %s and re-resolves',
  async (status) => {
    const row = await create({ status: 'Resolved' });
    const open = await update(row.id, 0, { status });
    expect(open.resolvedAt).toBeNull();
    const result = await update(row.id, 1, { status: 'Resolved' });
    expect(result.resolvedAt).toBe(result.updatedAt);
    expect(result.resolvedAt > row.resolvedAt).toBe(true);
  },
);
it('B15 preserves resolution during another edit', async () => {
  const row = await create({ status: 'Resolved' });
  const result = await update(row.id, 0, { status: 'Resolved', location: 'Hall' });
  expect(result.resolvedAt).toBe(row.resolvedAt);
  expect(result.activityHistory).toHaveLength(2);
  expect(result.activityHistory[1]).toMatchObject({
    field: 'location',
    previousValue: null,
    newValue: 'Hall',
  });
});
it('B16 keeps complete stored state unchanged on no-op and invalid edits', async () => {
  const row = await create();
  const before = await snapshot();
  expect(
    await update(row.id, 0, {
      title: ' ' + row.title + ' ',
      assignedTo: ' ',
      departmentId: departmentId.toUpperCase(),
    }),
  ).toEqual(row);
  for (const invalid of [
    {},
    { priority: 'Low', title: ' ' },
    { assignedTo: 42 },
    { title: [] },
    { description: { $ne: null } },
    ...[
      'id',
      '_id',
      '__v',
      'version',
      'activityHistory',
      'createdAt',
      'updatedAt',
      'resolvedAt',
    ].map((key) => ({ [key]: 0, title: 'Changed' })),
  ]) {
    await patch(row.id).set(revision, '0').send(invalid).expect(400);
  }
  expect(await snapshot()).toEqual(before);
});
it('B17 accepts exactly one concurrent edit on a revision, retaining only winning history', async () => {
  const row = await create();
  const responses = await Promise.all(
    ['Low', 'Medium'].map((priority) => patch(row.id).set(revision, '0').send({ priority })),
  );
  expect(responses.map((response) => response.status).sort()).toEqual([200, 409]);
  const winner = responses.find((response) => response.status === 200)?.body.data;
  expect(responses.find((response) => response.status === 409)?.body.error.code).toBe(
    'VERSION_CONFLICT',
  );
  expect(winner.activityHistory).toHaveLength(2);
  expect(winner.version).toBe(1);
  expect(winner.activityHistory[1].newValue).toBe(winner.priority);
  await get(`${path}/${row.id}`).expect(200, { data: winner });
});

it('B17 retains the latest 100 entries even when the boundary splits an edit', async () => {
  const row = await create();
  let latest = row;
  const expected = [];
  for (let i = 0; i < 35; i++) {
    const patch = { title: `New ${i}`, location: `Place ${i}`, assignedTo: `Team ${i}` };
    latest = await update(row.id, i, patch);
    expected.push(patch.title, patch.assignedTo, patch.location);
  }
  const stored = await Incident.findById(row.id).lean();
  expect(stored?.activityHistory.map((entry) => entry.newValue)).toEqual(expected.slice(-100));
  expect(latest.activityHistory).toHaveLength(100);
  expect(latest.version).toBe(35);
});

it('B18 rejects absent, malformed, duplicate and stale versions before changing anything', async () => {
  const row = await create();
  await update(row.id, 0, { title: 'Altered' });
  const before = await snapshot();
  for (const value of [
    undefined,
    '0',
    '01',
    '-1',
    '1.0',
    '1e3',
    '9007199254740992',
    '1, 1',
    ['1', '1'],
  ]) {
    const modify = patch(row.id).send({ title: 'Altered' });
    const discard = remove(row.id);
    for (const req of [modify, discard]) {
      if (value !== undefined) req.set({ [revision]: value });
      const response = await req.expect(value === '0' ? 409 : 400);
      expect(response.body.error.code).toBe(value === '0' ? 'VERSION_CONFLICT' : 'INVALID_REQUEST');
    }
  }
  expect(await snapshot()).toEqual(before);
});

it('B18 races an edit against deletion without silently applying both', async () => {
  const row = await create();
  const [modify, discard] = await Promise.all([
    patch(row.id).set(revision, '0').send({ priority: 'Low' }),
    remove(row.id).set(revision, '0'),
  ]);
  const persisted = await Incident.findById(row.id).lean();
  if (modify.status === 200) {
    expect(discard.status).toBe(409);
    expect(persisted).toMatchObject({ priority: 'Low', __v: 1 });
  } else {
    expect(modify.status).toBe(404);
    expect(discard.status).toBe(204);
    expect(persisted).toBeNull();
  }
});

it('B19 deletes a single incident and embedded history with no response body', async () => {
  const row = await create();
  const other = await create();
  await update(row.id, 0, { status: 'Resolved' });
  const deleted = await remove(row.id).set(revision, '1').expect(204);
  expect(deleted.text).toBe('');
  expect(deleted.headers['content-type']).toBeUndefined();
  expect(await Incident.findById(row.id)).toBeNull();
  await get(`${path}/${row.id}`).expect(404);
  await remove(row.id).set(revision, '1').expect(404);
  await get(`${path}/${other.id}`).expect(200, { data: other });
  expect(await Department.countDocuments()).toBe(6);
});

async function checkDashboard() {
  const rows = await Incident.find().sort({ createdAt: -1, _id: -1 }).lean();
  const metrics = await dashboard();
  expect(metrics).toEqual({
    total: rows.length,
    open: rows.filter((row) => row.status === 'Open').length,
    inProgress: rows.filter((row) => row.status === 'In Progress').length,
    resolved: rows.filter((row) => row.status === 'Resolved').length,
    criticalUnresolved: rows.filter(
      (row) => row.priority === 'Critical' && row.status !== 'Resolved',
    ).length,
    recent: rows
      .slice(0, 5)
      .map(({ _id, title, departmentId, priority, status, createdAt, updatedAt }) => ({
        id: _id.toHexString(),
        title,
        departmentId: departmentId.toHexString(),
        priority,
        status,
        createdAt: createdAt.toISOString(),
        updatedAt: updatedAt.toISOString(),
      })),
  });
  expect(metrics.open + metrics.inProgress + metrics.resolved).toBe(metrics.total);
  expect((await get(path + '?limit=3').expect(200)).body.meta.total).toBe(metrics.total);
}
it('B20 returns numeric zeros and computes global counts over every status and priority', async () => {
  await checkDashboard();
  for (const priority of priorities) {
    for (const status of statuses) await create({ priority, status });
  }
  await checkDashboard();
  expect((await dashboard()).criticalUnresolved).toBe(2);
});
it('B21 recalculates after creation, priority, resolution, reopening and deletion', async () => {
  const { id } = await create();
  await checkDashboard();
  await update(id, 0, { priority: 'Critical' });
  await checkDashboard();
  await update(id, 1, { status: 'Resolved' });
  await checkDashboard();
  await update(id, 2, { status: 'Open' });
  await checkDashboard();
  await remove(id).set(revision, '3').expect(204);
  await checkDashboard();
});

it('B22 rejects malformed JSON, operators, unsupported media types and oversized bodies', async () => {
  for (const body of [
    [],
    { ...input(), _id: 'x' },
    { ...input(), title: { $regex: '.*' } },
    { ...input(), ...{ ['__proto__']: { a: 1 } } },
    { $set: input() },
  ]) {
    await post().send(body).expect(400);
  }
  await post().type('application/json').send('{').expect(400);
  await post().type('text/plain').send('message').expect(415);
  await post()
    .send({ ...input(), description: 'd'.repeat(32768) })
    .expect(413);
});
it('B22 forbids query strings on other endpoints, and read or delete bodies', async () => {
  const row = await create();
  const before = await snapshot();
  await get(`${path}/${row.id}?x=1`).expect(400);
  await get('/api/dashboard?extra=1').expect(400);
  await post().query({ q: 'x' }).send(input()).expect(400);
  await get(path).send({ extra: true }).expect(400);
  await remove(row.id).set(revision, '0').send({ extra: true }).expect(400);
  await get('/api/unknown').expect(404);
  expect(await snapshot()).toEqual(before);
});

it('B23 and B01 fail promptly on disconnect, recover and preserve existing data', async () => {
  const row = await create();
  const before = await snapshot();
  await mongoose.disconnect();
  try {
    const since = Date.now();
    const response = await get('/api/health').expect(503);
    expect(Date.now() - since).toBeLessThan(2000);
    expect(response.body).toEqual({
      error: { code: 'DATABASE_UNAVAILABLE', message: 'Database unavailable. Try again shortly.' },
    });
    await get(path).expect(503);
    await get('/api/dashboard').expect(503);
    await post().send(input()).expect(503);
    await patch(row.id).set(revision, '0').send({ title: 'Changed' }).expect(503);
    await remove(row.id).set(revision, '0').expect(503);
  } finally {
    await connect(config);
  }
  await get('/api/health').expect(200);
  expect(await snapshot()).toEqual(before);
});

it('B24 hides internal error information and never returns fabricated results', async () => {
  vi.spyOn(Department, 'find').mockImplementationOnce(() => {
    throw new Error('private test diagnostic');
  });
  await get('/api/departments').expect(500, {
    error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred.' },
  });
});

it('B25 blocks untrusted hosts, origins and cross-site writes', async () => {
  await get(path).set('Host', 'other.invalid').expect(403);
  for (const origin of ['null', 'https://other.invalid', config.clientOrigin + '.invalid']) {
    const response = await post().set('Origin', origin).send(input()).expect(403);
    expect(response.headers['access-control-allow-origin']).toBeUndefined();
    expect(response.body.error.code).toBe('FORBIDDEN_ORIGIN');
  }
  await post().set('Sec-Fetch-Site', 'cross-site').send(input()).expect(403);
});
it('B25 permits the exact proxy origin and restricts methods and headers on preflight', async () => {
  await get(path)
    .set('Origin', config.clientOrigin)
    .expect('access-control-allow-origin', config.clientOrigin)
    .expect(200);
  const preflight = (origin: string, method: string, headers: string) =>
    request(server)
      .options(path)
      .set('Host', host)
      .set('Origin', origin)
      .set('Access-Control-Request-Method', method)
      .set('Access-Control-Request-Headers', headers);
  const response = await preflight(
    config.clientOrigin,
    'PATCH',
    'Content-Type, X-Incident-Version',
  ).expect(204);
  expect(response.headers['access-control-allow-methods']).toBe('GET, POST, PATCH, DELETE');
  expect(response.headers['access-control-allow-headers']).toBe('content-type, x-incident-version');
  expect(response.headers['access-control-allow-origin']).toBe(config.clientOrigin);
  await preflight('null', 'PATCH', revision).expect(403);
  await preflight(config.clientOrigin, 'PUT', revision).expect(403);
  await preflight(config.clientOrigin, 'DELETE', 'Authorization').expect(403);
});

it('L2/L6 sets nosniff, ignores whitespace-only search and rejects unpaired surrogate JSON', async () => {
  const row = await create();
  await get('/api/health').expect('x-content-type-options', 'nosniff').expect(200);
  const blank = await get(`${path}?q=%20%20`).expect(200);
  expect(blank.body.data.some((item: { id: string }) => item.id === row.id)).toBe(true);
  await request(server)
    .post(path)
    .set('Host', host)
    .set('Content-Type', 'application/json')
    .send(JSON.stringify({ ...input(), title: 'Bad \ud800 title' }))
    .expect(400);
});
