import { expect, it } from 'vitest';
import { parseConfig } from '../config.js';
import { planEdit } from '../lifecycle.js';
import { activityEntry, createBody, id, listQuery, patchBody, version } from '../validation.js';

const dev = 'mongodb://127.0.0.1:27017/eventops_dev';
const test = 'mongodb://127.0.0.1:27018/eventops_test';
const env = { NODE_ENV: 'test', MONGODB_TEST_URI: test, MONGODB_URI: dev };

it('selects only the dedicated test listener in test mode', () => {
  expect(parseConfig(env)).toMatchObject({
    uri: test,
    database: 'eventops_test',
    mongoPort: 27018,
  });
  expect(parseConfig({ ...env, NODE_ENV: 'development' })).toMatchObject({
    uri: dev,
    database: 'eventops_dev',
    mongoPort: 27017,
  });
});
it.each([
  undefined,
  '',
  dev,
  test + '/',
  test + '?replicaSet=demo',
  test.replace('27018', '27017'),
  test.replace('127.0.0.1', 'localhost'),
  test.replace('eventops_test', 'eventops_dev'),
])('refuses invalid test URI case %#', (uri) => {
  expect(() => parseConfig({ ...env, MONGODB_TEST_URI: uri })).toThrow();
});
it.each([
  { HOST: '0.0.0.0' },
  { HOST: '::1' },
  { PORT: '65536' },
  { PORT: '0' },
  { CLIENT_ORIGIN: 'http://remote.example:5173' },
  { CLIENT_ORIGIN: 'http://127.0.0.1:5173/' },
  { NODE_ENV: 'production' },
  { NODE_ENV: 'development', MONGODB_URI: test },
])('refuses unsafe configuration case %#', (values) => {
  expect(() => parseConfig({ ...env, ...values })).toThrow();
});

const base = createBody.parse({
  title: 'Entry',
  description: 'Move barrier',
  priority: 'High',
  departmentId: 'A'.repeat(24),
});
const now = new Date('2026-01-02T10:00:00.000Z');
const first = new Date('2026-01-01T10:00:00.000Z');
const resolved = { ...base, status: 'Resolved' as const };

it('normalizes IDs and optional blanks before detecting no-op edits', () => {
  const patch = patchBody.parse({
    title: ' Entry ',
    departmentId: 'A'.repeat(24),
    location: '   ',
  });
  expect(base).toMatchObject({
    status: 'Open',
    departmentId: 'a'.repeat(24),
    location: null,
    assignedTo: null,
  });
  expect(planEdit(base, null, patch, now)).toBeNull();
});
it('compares in fixed history order and shares one edit timestamp', () => {
  const patch = patchBody.parse({
    location: 'Hall',
    status: 'Resolved',
    priority: 'Critical',
    title: ' Entry ',
  });
  const edit = planEdit(base, null, patch, now);
  expect(edit?.history).toEqual([
    {
      action: 'Updated',
      field: 'priority',
      previousValue: 'High',
      newValue: 'Critical',
      timestamp: now,
    },
    {
      action: 'Updated',
      field: 'status',
      previousValue: 'Open',
      newValue: 'Resolved',
      timestamp: now,
    },
    { action: 'Updated', field: 'location', previousValue: null, newValue: 'Hall', timestamp: now },
  ]);
  expect(edit?.resolvedAt).toEqual(now);
});
it.each(['Open', 'In Progress'] as const)(
  'clears resolution on reopening into %s, then timestamps the next resolution',
  (status) => {
    expect(planEdit(resolved, first, { status }, now)?.resolvedAt).toBeNull();
    expect(planEdit({ ...base, status }, null, { status: 'Resolved' }, now)?.resolvedAt).toEqual(
      now,
    );
  },
);
it('retains the original resolution when still resolved', () => {
  expect(
    planEdit(resolved, first, { status: 'Resolved', location: 'Gate' }, now)?.resolvedAt,
  ).toEqual(first);
});
it('rejects incompatible activity payloads', () => {
  const payload = {
    action: 'Updated',
    field: 'title',
    timestamp: now,
    previousValue: 'Ticket',
    newValue: 'Entry',
  };
  for (const change of [
    { action: 'Created' },
    { field: '__v' },
    { previousValue: null },
    { newValue: 'Entry ' },
    { newValue: 'Ticket' },
    { newValue: undefined },
  ]) {
    expect(activityEntry.safeParse({ ...payload, ...change }).success).toBe(false);
  }
});
it('counts UTF-16 units after trimming and rejects unpaired surrogates', () => {
  expect(createBody.parse({ ...base, title: ' 🎵'.trim().repeat(60) + ' ' }).title).toHaveLength(
    120,
  );
  expect(patchBody.safeParse({ title: '🎵'.repeat(61) }).success).toBe(false);
  expect(patchBody.safeParse({ title: '\ud800' }).success).toBe(false);
});
it('admits only canonical decimal safe version strings', () => {
  for (const invalid of ['-1', '01', '1.0', '1e3', '9007199254740992', 1, '1, 1', null]) {
    expect(version.safeParse(invalid).success).toBe(false);
  }
  expect(version.parse('9007199254740991')).toBe(Number.MAX_SAFE_INTEGER);
});
it('requires full hexadecimal IDs and positive bounded pagination', () => {
  expect(id.safeParse('g'.repeat(24)).success).toBe(false);
  expect(listQuery.parse({ q: '   ', page: '10000', limit: '50' })).toEqual({
    q: '',
    page: 10000,
    limit: 50,
  });
  expect(listQuery.safeParse({ page: 1 }).success).toBe(false);
});
