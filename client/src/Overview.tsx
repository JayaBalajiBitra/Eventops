import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { api } from './api';
import {
  PageHeader,
  ReportLink,
  Loading,
  ReadError,
  Empty,
  IncidentRows,
  DirectoryFeedback,
} from './components';
import { useRead } from './use-read';

export function Dashboard() {
  const dashboard = useRead('dashboard', api.dashboard);
  const directory = useRead('departments', api.departments);
  const data = dashboard.value?.data;
  return (
    <>
      <PageHeader title="Dashboard" actions={<ReportLink />} />
      <section aria-label="Incident totals" aria-busy={dashboard.loading}>
        {dashboard.loading && <Loading>Loading incident totals…</Loading>}
        {dashboard.error && (
          <ReadError
            label="Unable to load dashboard"
            error={dashboard.error}
            retry={dashboard.retry}
          />
        )}
        {data && (
          <dl className="metrics">
            <div>
              <dt>Total</dt>
              <dd>{data.total}</dd>
            </div>
            <div className="metric-open">
              <dt>Open</dt>
              <dd>{data.open}</dd>
            </div>
            <div className="metric-progress">
              <dt>In Progress</dt>
              <dd>{data.inProgress}</dd>
            </div>
            <div className="metric-resolved">
              <dt>Resolved</dt>
              <dd>{data.resolved}</dd>
            </div>
            <div className="metric-critical">
              <dt>Critical unresolved</dt>
              <dd>{data.criticalUnresolved}</dd>
            </div>
          </dl>
        )}
      </section>
      <section className="panel recent">
        <div className="section-header">
          <h2>Recent incidents</h2>
          <Link to="/incidents" className="button secondary">
            View all
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <DirectoryFeedback directory={directory} />
        {dashboard.loading && <Loading>Loading recent incidents…</Loading>}
        {data &&
          (data.recent.length ? (
            <IncidentRows incidents={data.recent} departments={directory.value?.data} />
          ) : (
            <Empty title="No incidents yet" action={<ReportLink />}>
              Reported incidents will appear here.
            </Empty>
          ))}
        {dashboard.error && (
          <p className="section-message">Recent incidents are currently unavailable.</p>
        )}
      </section>
    </>
  );
}

export function Departments() {
  const directory = useRead('departments', api.departments);
  return (
    <>
      <PageHeader title="Departments" />
      <section className="panel" aria-label="Department directory" aria-busy={directory.loading}>
        <DirectoryFeedback directory={directory} />
        {!!directory.value?.data.length && (
          <div className="department-list">
            <div className="department-head" aria-hidden="true">
              <span>Name</span>
              <span>Responsibilities</span>
            </div>
            {directory.value.data.map(({ id, name, description }) => (
              <article className="department-row" key={id}>
                <h2>{name}</h2>
                <p>{description}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
