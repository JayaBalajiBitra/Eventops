import { useEffect, useRef, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { ArrowLeft, ArrowRight, AlertTriangle, Plus, RotateCcw, Inbox } from 'lucide-react';
import type { ApiError, Department, IncidentSummary } from './api';

export function PageHeader({
  title,
  actions,
  back,
}: {
  title: string;
  actions?: ReactNode;
  back?: string;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const pathname = useLocation().pathname;
  useEffect(() => {
    document.title = title + ' | EventOps';
    heading.current?.focus();
  }, [pathname, title]);
  return (
    <header className="page-header">
      <div className="min-w-0">
        {back && (
          <Link className="back-link" to={back}>
            <ArrowLeft size={16} aria-hidden="true" />
            Back to incidents
          </Link>
        )}
        <h1 ref={heading} tabIndex={-1}>
          {title}
        </h1>
      </div>
      {actions && <div className="header-actions">{actions}</div>}
    </header>
  );
}

export function ReportLink({ queue }: { queue?: string }) {
  return (
    <Link className="button primary" to="/incidents/new" state={{ queue }}>
      <Plus size={18} aria-hidden="true" />
      Report incident
    </Link>
  );
}

export function ReadError({
  label,
  error,
  retry,
}: {
  label: string;
  error: ApiError;
  retry: () => void;
}) {
  return (
    <div className="feedback error" role="alert">
      <AlertTriangle size={20} aria-hidden="true" />
      <div>
        <strong>{label}</strong>
        <p>{error.message}</p>
      </div>
      <button type="button" className="button secondary" onClick={retry}>
        <RotateCcw size={16} aria-hidden="true" />
        Retry
      </button>
    </div>
  );
}

export function Loading({ children }: { children: ReactNode }) {
  return (
    <div className="feedback" role="status" aria-busy="true">
      <span className="loading-dot" aria-hidden="true" />
      {children}
    </div>
  );
}

export function Empty({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <Inbox size={28} aria-hidden="true" />
      <h3>{title}</h3>
      <p>{children}</p>
      {action}
    </div>
  );
}

export function Badge({ value }: { value: string }) {
  return (
    <span className={'badge ' + value.toLowerCase().replaceAll(' ', '-')}>
      <span aria-hidden="true" className="badge-dot" />
      {value}
    </span>
  );
}

export function DateTime({ value }: { value: string }) {
  const text = new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(new Date(value));
  return <time dateTime={value}>{text}</time>;
}

export function departmentName(departments: Department[] | undefined, id: string) {
  return departments?.find((department) => department.id === id)?.name ?? 'Department unavailable';
}

export function DirectoryFeedback({
  directory,
}: {
  directory: {
    loading: boolean;
    error: ApiError | null;
    value: { data: Department[] } | null;
    retry: () => void;
  };
}) {
  if (directory.loading) return <Loading>Loading departments…</Loading>;
  if (directory.error)
    return (
      <ReadError
        label="Unable to load departments"
        error={directory.error}
        retry={directory.retry}
      />
    );
  if (directory.value?.data.length === 0)
    return (
      <div className="feedback" role="status">
        <p>No departments found. Run the department seed command, then retry.</p>
        <button className="button secondary" type="button" onClick={directory.retry}>
          Retry
        </button>
      </div>
    );
  return null;
}

export function IncidentRows({
  incidents,
  departments,
  queue,
  editable = false,
}: {
  incidents: IncidentSummary[];
  departments?: Department[];
  queue?: string;
  editable?: boolean;
}) {
  return (
    <table className="incident-table">
      <thead>
        <tr>
          <th scope="col">Title</th>
          <th scope="col">Department</th>
          <th scope="col">Priority</th>
          <th scope="col">Status</th>
          <th scope="col">Created</th>
          {editable && <th scope="col">Actions</th>}
        </tr>
      </thead>
      <tbody>
        {incidents.map((incident) => (
          <tr key={incident.id}>
            <td data-label="Title">
              <Link className="incident-title" to={'/incidents/' + incident.id} state={{ queue }}>
                {incident.title}
              </Link>
            </td>
            <td data-label="Department">{departmentName(departments, incident.departmentId)}</td>
            <td data-label="Priority">
              <Badge value={incident.priority} />
            </td>
            <td data-label="Status">
              <Badge value={incident.status} />
            </td>
            <td data-label="Created" className="timestamp">
              <DateTime value={incident.createdAt} />
            </td>
            {editable && (
              <td data-label="Actions">
                <Link
                  className="button secondary table-action"
                  aria-label={'Edit ' + incident.title}
                  to={'/incidents/' + incident.id + '/edit'}
                  state={{ queue }}
                >
                  Edit
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
export function queueFromState(state: unknown): string {
  const queue = (state as { queue?: unknown } | null)?.queue;
  return typeof queue === 'string' && (queue === '/incidents' || queue.startsWith('/incidents?'))
    ? queue
    : '/incidents';
}
