import { useCallback, useRef, useState, type KeyboardEvent, type SyntheticEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { Pencil, Trash2 } from 'lucide-react';
import { api, ApiError, fieldLabels, type Department, type Incident } from './api';
import {
  Badge,
  DateTime,
  departmentName,
  DirectoryFeedback,
  Loading,
  PageHeader,
  queueFromState,
  ReadError,
} from './components';
import { useRead } from './use-read';

function DeleteConfirmation({
  incident,
  queue,
  reload,
}: {
  incident: Incident;
  queue: string;
  reload: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const navigate = useNavigate();
  function open() {
    dialog.current?.showModal();
    cancel.current?.focus();
  }
  function close() {
    dialog.current?.close();
    trigger.current?.focus();
  }
  function onCancel(event: SyntheticEvent) {
    event.preventDefault();
    if (!submitting) close();
  }
  function containFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'Tab') return;
    const controls = Array.from(
      dialog.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? [],
    );
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }
  async function confirm() {
    if (submitting || error) return;
    setSubmitting(true);
    try {
      await api.remove(incident.id, incident.version);
      navigate(queue, { replace: true, state: { notice: 'Incident deleted.' } });
    } catch (failure) {
      setError(
        failure instanceof ApiError ? failure : new ApiError('Could not confirm deletion.', 0),
      );
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <>
      <button ref={trigger} type="button" className="button danger-outline" onClick={open}>
        <Trash2 size={17} aria-hidden="true" />
        Delete
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="delete-title"
        onCancel={onCancel}
        onKeyDown={containFocus}
        className="confirmation"
      >
        <h2 id="delete-title">Delete incident?</h2>
        <p>
          Delete <strong>{incident.title}</strong> permanently? This also removes its activity
          history.
        </p>
        {error && (
          <div role="alert" className="feedback error">
            <div>
              <strong>Unable to delete incident</strong>
              <p>{error.message}</p>
              <p>Review the current record before confirming deletion again.</p>
            </div>
            <button
              type="button"
              className="button secondary"
              onClick={() => {
                close();
                reload();
              }}
            >
              Review current record
            </button>
          </div>
        )}
        <div className="dialog-actions">
          <button
            ref={cancel}
            type="button"
            className="button secondary"
            disabled={submitting}
            onClick={close}
          >
            Cancel
          </button>
          <button
            type="button"
            className="button danger"
            disabled={submitting || !!error}
            onClick={confirm}
          >
            {submitting ? 'Deleting…' : 'Delete incident'}
          </button>
        </div>
      </dialog>
    </>
  );
}

function History({ incident, departments }: { incident: Incident; departments?: Department[] }) {
  return (
    <section className="panel history">
      <div className="section-header">
        <h2>Recent activity</h2>
        <span className="muted">Up to 100 entries</span>
      </div>
      <ol>
        {[...incident.activityHistory].reverse().map((entry, index) => {
          const format = (value: string | null) =>
            entry.action === 'Updated' && entry.field === 'departmentId' && value
              ? departmentName(departments, value)
              : (value ??
                (entry.action === 'Updated' && entry.field === 'assignedTo'
                  ? 'Unassigned'
                  : 'Not specified'));
          return (
            <li key={index}>
              <span className="timeline-point" aria-hidden="true" />
              <div>
                <p className="activity-label">
                  {entry.action === 'Created' ? 'Incident created' : fieldLabels[entry.field]}
                </p>
                {entry.action === 'Updated' && (
                  <p className="activity-change">
                    {format(entry.previousValue)} <span aria-label="changed to">→</span>{' '}
                    {format(entry.newValue)}
                  </p>
                )}
              </div>
              <span className="timestamp">
                <DateTime value={entry.timestamp} />
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function IncidentDetail() {
  const { id = '' } = useParams();
  const queue = queueFromState(useLocation().state);
  const load = useCallback((signal: AbortSignal) => api.incident(id, signal), [id]);
  const detail = useRead(id, load);
  const directory = useRead('departments', api.departments);
  const incident = detail.value?.data;
  const departments = directory.value?.data;
  return (
    <>
      <PageHeader
        title={incident?.title ?? 'Incident detail'}
        back={queue}
        actions={
          incident && (
            <>
              <Link
                className="button secondary"
                to={'/incidents/' + id + '/edit'}
                state={{ queue }}
              >
                <Pencil size={17} aria-hidden="true" />
                Edit
              </Link>
              <DeleteConfirmation
                key={incident.version}
                incident={incident}
                queue={queue}
                reload={detail.retry}
              />
            </>
          )
        }
      />
      {detail.loading && <Loading>Loading incident…</Loading>}
      {detail.error &&
        (detail.error.status === 404 ? (
          <div className="feedback error" role="alert">
            <p>Incident not found. It may have been deleted.</p>
            <Link className="button secondary" to={queue}>
              Back to incidents
            </Link>
          </div>
        ) : (
          <ReadError label="Unable to load incident" error={detail.error} retry={detail.retry} />
        ))}
      {incident && (
        <>
          <DirectoryFeedback directory={directory} />
          <section className="panel detail-panel">
            <div className="description">
              <div className="detail-badges">
                <Badge value={incident.priority} />
                <Badge value={incident.status} />
              </div>
              <h2>Description</h2>
              <p className="description-text">{incident.description}</p>
            </div>
            <dl className="metadata">
              <div>
                <dt>Department</dt>
                <dd>{departmentName(departments, incident.departmentId)}</dd>
              </div>
              <div>
                <dt>Assigned to</dt>
                <dd>{incident.assignedTo ?? 'Unassigned'}</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>{incident.location ?? 'Not specified'}</dd>
              </div>
            </dl>
            <dl className="detail-dates">
              <div>
                <dt>Created</dt>
                <dd>
                  <DateTime value={incident.createdAt} />
                </dd>
              </div>
              <div>
                <dt>Updated</dt>
                <dd>
                  <DateTime value={incident.updatedAt} />
                </dd>
              </div>
              <div>
                <dt>Resolved</dt>
                <dd>
                  {incident.resolvedAt ? <DateTime value={incident.resolvedAt} /> : 'Not resolved'}
                </dd>
              </div>
            </dl>
          </section>
          <History incident={incident} departments={departments} />
        </>
      )}
    </>
  );
}
