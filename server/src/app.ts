import express, { type Request, type RequestHandler } from 'express';
import mongoose from 'mongoose';
import type { Config } from './config.js';
import { assertReady } from './database.js';
import { ApiError, handleError, validated } from './errors.js';
import {
  createIncident,
  dashboard,
  editIncident,
  getIncident,
  listIncidents,
  removeIncident,
} from './incidents.js';
import { Department } from './models.js';
import { createBody, id, listQuery, patchBody, version } from './validation.js';

type HttpConfig = Pick<Config, 'port' | 'clientOrigin'>;

function policy({ port, clientOrigin }: HttpConfig): RequestHandler {
  const methods = ['GET', 'POST', 'PATCH', 'DELETE'];
  const headers = ['content-type', 'x-incident-version'];
  return (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    res.set('X-Content-Type-Options', 'nosniff');
    const origin = req.get('Origin');
    if (
      req.headersDistinct.host?.length !== 1 ||
      req.get('Host') !== `127.0.0.1:${port}` ||
      (origin !== undefined && origin !== clientOrigin) ||
      (req.method !== 'GET' && req.get('Sec-Fetch-Site') === 'cross-site')
    )
      throw new ApiError('FORBIDDEN_ORIGIN');

    if (origin) {
      res.vary('Origin');
      res.set('Access-Control-Allow-Origin', clientOrigin);
    }
    if (req.method === 'OPTIONS') {
      const method = req.get('Access-Control-Request-Method') ?? '';
      const requested = req.get('Access-Control-Request-Headers')?.toLowerCase().split(',') ?? [];
      if (
        !origin ||
        !methods.includes(method) ||
        requested.some((name) => !headers.includes(name.trim()))
      ) {
        throw new ApiError('FORBIDDEN_ORIGIN');
      }
      res.set('Access-Control-Allow-Methods', methods.join(', '));
      res.set('Access-Control-Allow-Headers', headers.join(', '));
      res.status(204).end();
      return;
    }

    if (!methods.includes(req.method)) throw new ApiError('NOT_FOUND');
    if (req.method !== 'GET' || req.path !== '/api/incidents') {
      if (req.originalUrl.includes('?')) throw new ApiError('INVALID_REQUEST');
    }
    if (req.method === 'GET' || req.method === 'DELETE') {
      if (req.headers['transfer-encoding'] || Number(req.get('Content-Length') ?? 0) !== 0) {
        throw new ApiError('INVALID_REQUEST');
      }
    }
    next();
  };
}

const jsonOnly: RequestHandler = (req, _res, next) => {
  if (!req.is('application/json')) throw new ApiError('UNSUPPORTED_MEDIA_TYPE');
  next();
};
const json = express.json({ limit: '32kb', strict: true });

function revision(req: Request) {
  const revisions = req.headersDistinct['x-incident-version'];
  if (revisions?.length !== 1) throw new ApiError('INVALID_REQUEST');
  return validated(version, revisions[0]);
}

function ready() {
  try {
    assertReady();
  } catch {
    throw new ApiError('DATABASE_UNAVAILABLE');
  }
}

export function createApp(
  options: HttpConfig = { port: 3000, clientOrigin: 'http://127.0.0.1:5173' },
) {
  const app = express();
  app.disable('x-powered-by');
  app.disable('etag');
  app.enable('case sensitive routing');
  app.enable('strict routing');
  app.use(policy(options));
  app.get('/api/health', async (_req, res) => {
    ready();
    try {
      const result = await mongoose.connection.db?.command({ ping: 1 }, { timeoutMS: 1900 });
      if (result?.ok !== 1) throw new ApiError('DATABASE_UNAVAILABLE');
    } catch {
      throw new ApiError('DATABASE_UNAVAILABLE');
    }
    res.json({ data: { ready: true, database: 'ready' } });
  });
  app.get('/api/departments', async (_req, res) => {
    ready();
    const rows = await Department.find().sort({ name: 1 }).lean();
    res.json({
      data: rows.map(({ _id, name, description }) => ({
        id: _id.toHexString(),
        name,
        description,
      })),
    });
  });
  app.get('/api/dashboard', async (_req, res) => {
    ready();
    res.json({ data: await dashboard() });
  });
  app.get('/api/incidents', async (req, res) => {
    const params = new URLSearchParams(req.originalUrl.slice(req.path.length));
    const query = Object.fromEntries(params);
    if (params.size !== Object.keys(query).length) throw new ApiError('INVALID_REQUEST');
    const filters = validated(listQuery, query);
    ready();
    res.json(await listIncidents(filters));
  });
  app.post('/api/incidents', jsonOnly, json, async (req, res) => {
    const body = validated(createBody, req.body);
    ready();
    const data = await createIncident(body);
    res.location(`/api/incidents/${data.id}`).status(201).json({ data });
  });
  app.get('/api/incidents/:id', async (req, res) => {
    const key = validated(id, req.params.id);
    ready();
    res.json({ data: await getIncident(key) });
  });
  app.patch('/api/incidents/:id', jsonOnly, json, async (req, res) => {
    const key = validated(id, req.params.id);
    const current = revision(req);
    const patch = validated(patchBody, req.body);
    ready();
    res.json({ data: await editIncident(key, current, patch) });
  });
  app.delete('/api/incidents/:id', async (req, res) => {
    const key = validated(id, req.params.id);
    const current = revision(req);
    ready();
    await removeIncident(key, current);
    res.status(204).end();
  });
  app.use(() => {
    throw new ApiError('NOT_FOUND');
  });
  app.use(handleError);
  return app;
}
