import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { api, priorities, statuses, type Department } from './api';
import {
  DirectoryFeedback,
  Empty,
  IncidentRows,
  Loading,
  PageHeader,
  ReadError,
  ReportLink,
} from './components';
import { useRead } from './use-read';

function options(values: readonly string[]) {
  return values.map((value) => (
    <option key={value} value={value}>
      {value}
    </option>
  ));
}

function Filters({
  query,
  departments,
  submit,
}: {
  query: URLSearchParams;
  departments: Department[];
  submit: (params: URLSearchParams) => void;
}) {
  const [search, setSearch] = useState(query.get('q') ?? '');
  const [departmentId, setDepartment] = useState(query.get('departmentId') ?? '');
  const [priority, setPriority] = useState(query.get('priority') ?? '');
  const [status, setStatus] = useState(query.get('status') ?? '');
  function apply(event: FormEvent) {
    event.preventDefault();
    const next = new URLSearchParams();
    for (const [key, value] of Object.entries({
      q: search.trim(),
      departmentId,
      priority,
      status,
    })) {
      if (value) next.set(key, value);
    }
    next.set('page', '1');
    submit(next);
  }
  function clear() {
    setSearch('');
    setDepartment('');
    setPriority('');
    setStatus('');
    submit(new URLSearchParams());
  }
  return (
    <form className="filters" onSubmit={apply} aria-label="Filter incidents">
      <label className="search-field">
        Search title or description
        <span className="search-input">
          <Search size={17} aria-hidden="true" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            maxLength={100}
            placeholder="Search incidents"
          />
        </span>
      </label>
      <label>
        Department
        <select value={departmentId} onChange={(event) => setDepartment(event.target.value)}>
          <option value="">All departments</option>
          {departmentId && !departments.some(({ id }) => id === departmentId) && (
            <option value={departmentId}>Selected department</option>
          )}
          {departments.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Priority
        <select value={priority} onChange={(event) => setPriority(event.target.value)}>
          <option value="">All priorities</option>
          {options(priorities)}
        </select>
      </label>
      <label>
        Status
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          {options(statuses)}
        </select>
      </label>
      <div className="filter-actions">
        <button className="button secondary" type="submit">
          Apply
        </button>
        <button className="button secondary" type="button" onClick={clear}>
          Clear
        </button>
      </div>
    </form>
  );
}

export function IncidentQueue() {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const queue = location.pathname + location.search;
  const query = new URLSearchParams(params);
  query.set('limit', '20');
  const key = query.toString();
  const load = useCallback((signal: AbortSignal) => api.incidents(key, signal), [key]);
  const incidents = useRead(key, load);
  const directory = useRead('departments', api.departments);
  const data = incidents.value;
  const meta = data?.meta;
  const hasFilters = ['q', 'departmentId', 'priority', 'status'].some((name) => !!params.get(name));
  const page = meta?.page;
  const lastPage = meta?.totalPages;
  useEffect(() => {
    if (page !== undefined && lastPage !== undefined && page > Math.max(1, lastPage)) {
      const next = new URLSearchParams(params);
      next.set('page', String(Math.max(1, lastPage)));
      setParams(next, { replace: true });
    }
  }, [page, lastPage, params, setParams]);
  function go(pageNumber: number) {
    const next = new URLSearchParams(params);
    next.set('page', String(pageNumber));
    setParams(next);
  }
  return (
    <>
      <PageHeader title="Incidents" actions={<ReportLink queue={queue} />} />
      <section className="panel">
        <Filters
          key={location.search}
          query={params}
          departments={directory.value?.data ?? []}
          submit={setParams}
        />
        <DirectoryFeedback directory={directory} />
        <div aria-busy={incidents.loading}>
          {incidents.loading && <Loading>Loading incidents…</Loading>}
          {incidents.error && (
            <ReadError
              label="Unable to load incidents"
              error={incidents.error}
              retry={incidents.retry}
            />
          )}
          {data && data.meta.page <= Math.max(1, data.meta.totalPages) && (
            <>
              <div className="result-count" role="status">
                {data.meta.total} {data.meta.total === 1 ? 'result' : 'results'}
              </div>
              {data.data.length > 0 ? (
                <IncidentRows
                  incidents={data.data}
                  departments={directory.value?.data}
                  editable
                  queue={queue}
                />
              ) : (
                <Empty
                  title={hasFilters ? 'No matching incidents' : 'No incidents yet'}
                  action={
                    hasFilters ? (
                      <button
                        className="button secondary"
                        onClick={() => setParams(new URLSearchParams())}
                      >
                        Clear filters
                      </button>
                    ) : (
                      <ReportLink queue={queue} />
                    )
                  }
                >
                  {hasFilters
                    ? 'Change your search or clear the filters.'
                    : 'Report an incident to begin tracking work.'}
                </Empty>
              )}
              {data.meta.total > 0 && (
                <div className="pagination">
                  <button
                    className="button secondary"
                    disabled={data.meta.page <= 1}
                    onClick={() => go(data.meta.page - 1)}
                  >
                    <ChevronLeft size={16} aria-hidden="true" />
                    Previous
                  </button>
                  <span>
                    Page {data.meta.page} of {data.meta.totalPages}
                  </span>
                  <button
                    className="button secondary"
                    disabled={data.meta.page >= Math.min(10000, data.meta.totalPages)}
                    onClick={() => go(data.meta.page + 1)}
                  >
                    Next
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                  {data.meta.page === 10000 && data.meta.totalPages > 10000 && (
                    <p>Narrow your search to see more results.</p>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
