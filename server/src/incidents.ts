import { Types } from 'mongoose';
import { ApiError } from './errors.js';
import { planEdit } from './lifecycle.js';
import { Department, Incident } from './models.js';
import { type Editable, type ListQuery } from './validation.js';

type SummaryRow = Pick<Editable, 'title' | 'priority' | 'status'> & {
  _id: Types.ObjectId;
  departmentId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

function summary(row: SummaryRow) {
  const { title, priority, status, createdAt, updatedAt } = row;
  return {
    id: row._id.toHexString(),
    title,
    departmentId: row.departmentId.toHexString(),
    priority,
    status,
    createdAt,
    updatedAt,
  };
}

type IncidentDocument = InstanceType<typeof Incident>;

function values(row: IncidentDocument): Editable {
  return {
    title: row.title,
    description: row.description,
    departmentId: row.departmentId.toHexString(),
    priority: row.priority,
    status: row.status,
    assignedTo: row.assignedTo ?? null,
    location: row.location ?? null,
  };
}

function detail(row: IncidentDocument) {
  return {
    ...summary(row),
    ...values(row),
    resolvedAt: row.resolvedAt,
    version: row.__v,
    activityHistory: row.activityHistory.map(
      ({ action, timestamp, field, previousValue, newValue }) =>
        action === 'Created'
          ? { action, timestamp }
          : { action, timestamp, field, previousValue, newValue },
    ),
  };
}

async function checkDepartment(id: string) {
  const departmentId = new Types.ObjectId(id);
  if (!(await Department.exists({ _id: departmentId }))) {
    throw new ApiError('INVALID_REQUEST', { departmentId: 'Select an existing department.' });
  }
  return departmentId;
}

export async function createIncident(input: Editable) {
  const departmentId = await checkDepartment(input.departmentId);
  const now = new Date();
  return detail(
    await Incident.create({
      ...input,
      departmentId,
      createdAt: now,
      updatedAt: now,
      resolvedAt: input.status === 'Resolved' ? now : null,
      activityHistory: [{ action: 'Created', timestamp: now }],
    }),
  );
}

async function currentIncident(id: string, version?: number) {
  const row = await Incident.findById(new Types.ObjectId(id));
  if (!row) throw new ApiError('NOT_FOUND');
  if (version !== undefined && row.__v !== version) throw new ApiError('VERSION_CONFLICT');
  return row;
}

export async function getIncident(id: string) {
  return detail(await currentIncident(id));
}

async function conditionalMiss(_id: Types.ObjectId): Promise<never> {
  throw new ApiError((await Incident.exists({ _id })) ? 'VERSION_CONFLICT' : 'NOT_FOUND');
}

export async function editIncident(id: string, version: number, patch: Partial<Editable>) {
  const current = await currentIncident(id, version);
  const prior = values(current);
  const departmentId = await checkDepartment(patch.departmentId ?? prior.departmentId);
  const edit = planEdit(prior, current.resolvedAt ?? null, patch, new Date());
  if (!edit) return detail(current);
  const { changes, updatedAt, resolvedAt, history } = edit;
  const row = await Incident.findOneAndUpdate(
    { _id: current._id, __v: version },
    {
      $set: {
        ...changes,
        ...('departmentId' in changes ? { departmentId } : {}),
        updatedAt,
        resolvedAt,
      },
      $inc: { __v: 1 },
      $push: { activityHistory: { $each: history, $slice: -100 } },
    },
    { runValidators: true, returnDocument: 'after' },
  );
  return row ? detail(row) : conditionalMiss(current._id);
}

export async function removeIncident(id: string, version: number) {
  const { _id } = await currentIncident(id, version);
  if (!(await Incident.findOneAndDelete({ _id, __v: version }))) await conditionalMiss(_id);
}

const order = { createdAt: -1, _id: -1 } as const;
const projection = {
  title: 1,
  priority: 1,
  status: 1,
  departmentId: 1,
  createdAt: 1,
  updatedAt: 1,
};

export async function listIncidents({ page, limit, q, priority, status, departmentId }: ListQuery) {
  const match: Record<string, unknown> = {};
  if (priority) match.priority = priority;
  if (status) match.status = status;
  if (departmentId) match.departmentId = new Types.ObjectId(departmentId);
  if (q) {
    const literal = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    match.$or = [{ title: literal }, { description: literal }];
  }

  type Page = { rows: SummaryRow[]; counts: { total: number }[] };
  const [result] = await Incident.aggregate<Page>([
    { $match: match },
    { $sort: order },
    { $project: projection },
    {
      $facet: {
        rows: [{ $skip: (page - 1) * limit }, { $limit: limit }],
        counts: [{ $count: 'total' }],
      },
    },
  ]);
  if (!result) throw new ApiError('INTERNAL_ERROR');
  const total = result.counts[0]?.total ?? 0;
  return {
    data: result.rows.map(summary),
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

export async function dashboard() {
  type Metrics = {
    total: number;
    open: number;
    inProgress: number;
    resolved: number;
    criticalUnresolved: number;
  };
  const count = (condition: object) => ({ $sum: { $cond: [condition, 1, 0] } });
  const [result] = await Incident.aggregate<{ recent: SummaryRow[]; metrics: Metrics[] }>([
    { $sort: order },
    { $project: projection },
    {
      $facet: {
        recent: [{ $limit: 5 }],
        metrics: [
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              open: count({ $eq: ['$status', 'Open'] }),
              inProgress: count({ $eq: ['$status', 'In Progress'] }),
              resolved: count({ $eq: ['$status', 'Resolved'] }),
              criticalUnresolved: count({
                $and: [{ $eq: ['$priority', 'Critical'] }, { $ne: ['$status', 'Resolved'] }],
              }),
            },
          },
          { $project: { _id: 0 } },
        ],
      },
    },
  ]);
  if (!result) throw new ApiError('INTERNAL_ERROR');
  const counts = result.metrics[0] ?? {
    total: 0,
    open: 0,
    inProgress: 0,
    resolved: 0,
    criticalUnresolved: 0,
  };
  return { ...counts, recent: result.recent.map(summary) };
}
