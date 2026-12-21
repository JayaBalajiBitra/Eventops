export const priorities = ['Low', 'Medium', 'High', 'Critical'] as const;
export const statuses = ['Open', 'In Progress', 'Resolved'] as const;
export type Priority = (typeof priorities)[number];
export type Status = (typeof statuses)[number];
export interface Department {
  id: string;
  name: string;
  description: string;
}
export interface IncidentFields {
  title: string;
  description: string;
  departmentId: string;
  priority: Priority;
  status: Status;
  assignedTo: string | null;
  location: string | null;
}
export interface IncidentSummary extends Pick<
  IncidentFields,
  'title' | 'departmentId' | 'priority' | 'status'
> {
  id: string;
  createdAt: string;
  updatedAt: string;
}
export type Activity =
  | { action: 'Created'; timestamp: string }
  | {
      action: 'Updated';
      timestamp: string;
      field: keyof IncidentFields;
      previousValue: string | null;
      newValue: string | null;
    };
export interface Incident extends IncidentSummary, IncidentFields {
  resolvedAt: string | null;
  version: number;
  activityHistory: Activity[];
}
export interface DashboardData {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  criticalUnresolved: number;
  recent: IncidentSummary[];
}
export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
export interface Envelope<T> {
  data: T;
}
export interface IncidentPage extends Envelope<IncidentSummary[]> {
  meta: PageMeta;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch('/api' + path, { ...init, cache: 'no-store' });
  } catch (error) {
    if (init?.signal?.aborted) throw error;
    throw new ApiError('Could not reach EventOps. Check the local server and try again.', 0);
  }
  if (response.status === 204) return undefined as T;
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(
      body?.error?.message ?? 'The server could not complete this request.',
      response.status,
      body?.error?.fields,
    );
  }
  if (!body || !('data' in body))
    throw new ApiError('The server returned an unexpected response.', 0);
  return body as T;
}

export const api = {
  dashboard: (signal?: AbortSignal) => request<Envelope<DashboardData>>('/dashboard', { signal }),
  departments: (signal?: AbortSignal) =>
    request<Envelope<Department[]>>('/departments', { signal }),
  incidents: (query: string, signal?: AbortSignal) =>
    request<IncidentPage>('/incidents?' + query, { signal }),
  incident: (id: string, signal?: AbortSignal) =>
    request<Envelope<Incident>>('/incidents/' + encodeURIComponent(id), { signal }),
  create: (fields: IncidentFields) =>
    request<Envelope<Incident>>('/incidents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fields),
    }),
  update: (id: string, version: number, fields: Partial<IncidentFields>) =>
    request<Envelope<Incident>>('/incidents/' + encodeURIComponent(id), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'X-Incident-Version': String(version) },
      body: JSON.stringify(fields),
    }),
  remove: (id: string, version: number) =>
    request<void>('/incidents/' + encodeURIComponent(id), {
      method: 'DELETE',
      headers: { 'X-Incident-Version': String(version) },
    }),
};

export const fieldLabels: Record<keyof IncidentFields, string> = {
  title: 'Title',
  description: 'Description',
  departmentId: 'Department',
  priority: 'Priority',
  status: 'Status',
  assignedTo: 'Assigned to',
  location: 'Location',
};
