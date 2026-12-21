import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import {
  api,
  ApiError,
  fieldLabels,
  priorities,
  statuses,
  type Department,
  type Incident,
  type IncidentFields,
  type Priority,
  type Status,
} from './api';
import { DirectoryFeedback, Loading, PageHeader, queueFromState, ReadError } from './components';
import { useRead } from './use-read';

type Draft = { [K in keyof IncidentFields]: string };
type FieldName = keyof Draft;
const keys = Object.keys(fieldLabels) as FieldName[];
const initial: Draft = {
  title: '',
  description: '',
  departmentId: '',
  priority: '',
  status: 'Open',
  assignedTo: '',
  location: '',
};
function fromIncident(incident: Incident): Draft {
  return {
    title: incident.title,
    description: incident.description,
    departmentId: incident.departmentId,
    priority: incident.priority,
    status: incident.status,
    assignedTo: incident.assignedTo ?? '',
    location: incident.location ?? '',
  };
}
function normalise(draft: Draft): IncidentFields {
  return {
    title: draft.title.trim(),
    description: draft.description.trim(),
    departmentId: draft.departmentId,
    priority: draft.priority as Priority,
    status: draft.status as Status,
    assignedTo: draft.assignedTo.trim() || null,
    location: draft.location.trim() || null,
  };
}
function changes(draft: Draft, original: Draft): Partial<IncidentFields> {
  const next = normalise(draft);
  const previous = normalise(original);
  return Object.fromEntries(
    keys.filter((key) => next[key] !== previous[key]).map((key) => [key, next[key]]),
  );
}
function validate(draft: Draft, departments: Department[]) {
  const fields: Partial<Record<FieldName, string>> = {};
  for (const [key, max] of [
    ['title', 120],
    ['description', 2000],
    ['assignedTo', 80],
    ['location', 120],
  ] as const) {
    const value = draft[key].trim();
    if ((key === 'title' || key === 'description') && !value)
      fields[key] = 'This field is required.';
    else if (value.length > max) fields[key] = 'Use ' + max + ' characters or fewer.';
  }
  if (!departments.some(({ id }) => id === draft.departmentId))
    fields.departmentId = 'Choose a department.';
  if (!priorities.includes(draft.priority as Priority)) fields.priority = 'Choose a priority.';
  if (!statuses.includes(draft.status as Status)) fields.status = 'Choose a status.';
  return fields;
}

function IncidentForm({
  incident,
  directory,
  queue,
}: {
  incident?: Incident;
  directory: ReturnType<typeof useRead<{ data: Department[] }>>;
  queue: string;
}) {
  const [base, setBase] = useState(incident);
  const [draft, setDraft] = useState(() => (incident ? fromIncident(incident) : initial));
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [failure, setFailure] = useState<ApiError | null>(null);
  const [saving, setSaving] = useState(false);
  const [checking, setChecking] = useState(false);
  const [fresh, setFresh] = useState<Incident | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const reconciliation = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  useEffect(() => {
    if (fresh) reconciliation.current?.focus();
  }, [fresh]);
  const departments = directory.value?.data ?? [];
  const diff = base ? changes(draft, fromIncident(base)) : {};
  const missingRecord = !!failure && failure.status === 404;
  const reviewRequired =
    !!failure &&
    (failure.status === 409 || failure.status === 0 || failure.status >= 500 || missingRecord);
  const cancelLink = incident && !missingRecord ? '/incidents/' + incident.id : queue;

  function fieldError(fields: Partial<Record<FieldName, string>>) {
    setErrors(fields);
    const first = keys.find((key) => fields[key]);
    if (first) form.current?.querySelector<HTMLElement>('#field-' + first)?.focus();
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (
      saving ||
      reviewRequired ||
      directory.loading ||
      !departments.length ||
      (base && !Object.keys(diff).length)
    )
      return;
    const invalid = validate(draft, departments);
    if (Object.keys(invalid).length) {
      fieldError(invalid);
      return;
    }
    setErrors({});
    setFailure(null);
    setSaving(true);
    try {
      const result = base
        ? await api.update(base.id, base.version, diff)
        : await api.create(normalise(draft));
      navigate('/incidents/' + result.data.id, {
        replace: true,
        state: { queue, notice: base ? 'Incident updated.' : 'Incident reported.' },
      });
    } catch (error) {
      const issue =
        error instanceof ApiError ? error : new ApiError('Could not verify the save.', 0);
      setFailure(issue);
      fieldError(issue.fields);
    } finally {
      setSaving(false);
    }
  }
  async function reviewCurrent() {
    if (!base || checking) return;
    setChecking(true);
    setReviewError(null);
    try {
      setFresh((await api.incident(base.id)).data);
    } catch (error) {
      setReviewError(error instanceof Error ? error.message : 'Unable to read the current record.');
    } finally {
      setChecking(false);
    }
  }
  function reconcile() {
    if (!fresh || !base) return;
    const current = fromIncident(fresh);
    const draftChanges = changes(draft, fromIncident(base));
    for (const key of keys) if (key in draftChanges) current[key] = draft[key];
    setDraft(current);
    setBase(fresh);
    setFresh(null);
    setFailure(null);
    setErrors({});
  }
  function field(
    key: FieldName,
    control: (attrs: {
      id: string;
      name: string;
      value: string;
      onChange: (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
      ) => void;
      'aria-invalid': boolean;
      'aria-describedby': string | undefined;
    }) => ReactNode,
    required = false,
  ) {
    return (
      <div className={'form-field field-' + key}>
        <label htmlFor={'field-' + key}>
          {fieldLabels[key]}{' '}
          {required && (
            <span className="required" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {control({
          id: 'field-' + key,
          name: key,
          value: draft[key],
          onChange: (event) => {
            setDraft({ ...draft, [key]: event.target.value });
            setErrors({ ...errors, [key]: undefined });
          },
          'aria-invalid': !!errors[key],
          'aria-describedby': errors[key] ? 'error-' + key : undefined,
        })}
        {errors[key] && (
          <p id={'error-' + key} className="field-error">
            {errors[key]}
          </p>
        )}
      </div>
    );
  }
  return (
    <section className="panel form-panel">
      <DirectoryFeedback directory={directory} />
      <form ref={form} onSubmit={submit} noValidate>
        <p className="muted required-note">
          Fields marked <span className="required">*</span> are required.
        </p>
        {Object.values(errors).some(Boolean) && (
          <div role="alert" className="feedback error">
            Check the highlighted fields below.
          </div>
        )}
        {failure && (
          <div role="alert" className="feedback error form-feedback">
            <div>
              <strong>Unable to save incident</strong>
              <p>{failure.message}</p>
              {reviewRequired && (
                <p>
                  {missingRecord
                    ? 'This incident no longer exists. Return to the incidents list.'
                    : base
                      ? 'Review the current incident before saving again. Your draft is preserved.'
                      : 'The report may have been saved. Search the incidents list before trying again.'}
                </p>
              )}
              {reviewError && <p>{reviewError}</p>}
            </div>
            {reviewRequired &&
              (missingRecord ? (
                <Link className="button secondary" to={queue}>
                  Back to incidents
                </Link>
              ) : base ? (
                <button
                  className="button secondary"
                  type="button"
                  onClick={reviewCurrent}
                  disabled={checking}
                >
                  {checking ? 'Checking…' : 'Review current detail'}
                </button>
              ) : (
                <div className="review-actions">
                  <Link
                    className="button secondary"
                    to="/incidents"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Check incidents
                  </Link>
                  <button
                    className="button secondary"
                    type="button"
                    onClick={() => setFailure(null)}
                  >
                    I checked, allow retry
                  </button>
                </div>
              ))}
          </div>
        )}
        {fresh && base && (
          <div
            ref={reconciliation}
            tabIndex={-1}
            role="status"
            aria-label="Review current values"
            className="feedback reconciliation"
          >
            <div>
              <strong>Review current values</strong>
              {keys
                .filter((key) => fromIncident(base)[key] !== fromIncident(fresh)[key])
                .map((key) => (
                  <p key={key}>
                    <strong>{fieldLabels[key]}</strong> — Current:{' '}
                    {key === 'departmentId'
                      ? (departments.find(({ id }) => id === fresh.departmentId)?.name ??
                        'Unavailable')
                      : fromIncident(fresh)[key] || 'Not specified'}
                    {key in diff && (
                      <>
                        {' '}
                        · Your draft:{' '}
                        {key === 'departmentId'
                          ? (departments.find(({ id }) => id === draft.departmentId)?.name ??
                            'Unavailable')
                          : draft[key] || 'Not specified'}
                      </>
                    )}
                  </p>
                ))}
              <p>Keep your edited fields and use the latest values for untouched fields.</p>
            </div>
            <button type="button" className="button secondary" onClick={reconcile}>
              Keep my changes and reconcile
            </button>
          </div>
        )}
        <fieldset disabled={saving} className="form-grid">
          {field(
            'title',
            (attrs) => (
              <input {...attrs} required maxLength={120} />
            ),
            true,
          )}
          {field(
            'description',
            (attrs) => (
              <textarea {...attrs} required maxLength={2000} rows={6} />
            ),
            true,
          )}
          {field(
            'departmentId',
            (attrs) => (
              <select {...attrs} required>
                <option value="">Choose department</option>
                {draft.departmentId && !departments.some(({ id }) => id === draft.departmentId) && (
                  <option value={draft.departmentId}>Department unavailable</option>
                )}
                {departments.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            ),
            true,
          )}
          {field(
            'priority',
            (attrs) => (
              <select {...attrs} required>
                <option value="">Choose priority</option>
                {priorities.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            ),
            true,
          )}
          {field('status', (attrs) => (
            <select {...attrs}>
              {statuses.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          ))}
          {field('assignedTo', (attrs) => (
            <input {...attrs} maxLength={80} placeholder="Optional team or person" />
          ))}
          {field('location', (attrs) => (
            <input {...attrs} maxLength={120} placeholder="Optional location" />
          ))}
        </fieldset>
        <div className="form-actions">
          <Link className="button secondary" to={cancelLink} state={{ queue }}>
            Cancel
          </Link>
          <button
            className="button primary"
            type="submit"
            disabled={
              saving ||
              directory.loading ||
              !departments.length ||
              reviewRequired ||
              (!!base && !Object.keys(diff).length)
            }
          >
            {saving ? 'Saving…' : base ? 'Save changes' : 'Report incident'}
          </button>
        </div>
      </form>
    </section>
  );
}

function EditPage({ id, queue }: { id: string; queue: string }) {
  const load = useCallback((signal: AbortSignal) => api.incident(id, signal), [id]);
  const detail = useRead(id, load);
  const directory = useRead('departments', api.departments);
  return (
    <>
      <PageHeader title="Edit incident" back={queue} />
      {detail.loading && <Loading>Loading incident…</Loading>}
      {detail.error &&
        (detail.error.status === 404 ? (
          <div className="feedback error" role="alert">
            <p>Incident not found.</p>
            <Link className="button secondary" to={queue}>
              Back to incidents
            </Link>
          </div>
        ) : (
          <ReadError label="Unable to load incident" error={detail.error} retry={detail.retry} />
        ))}
      {detail.value && (
        <IncidentForm key={id} incident={detail.value.data} queue={queue} directory={directory} />
      )}
    </>
  );
}

function CreatePage({ queue }: { queue: string }) {
  const directory = useRead('departments', api.departments);
  return (
    <>
      <PageHeader title="Report incident" back={queue} />
      <IncidentForm directory={directory} queue={queue} />
    </>
  );
}

export function IncidentFormPage() {
  const { id } = useParams();
  const queue = queueFromState(useLocation().state);
  return id ? <EditPage id={id} queue={queue} /> : <CreatePage queue={queue} />;
}
