import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { App } from './App';
import type { Incident } from './api';

const department = {
  id: '652000000000000000000001',
  name: 'Operations',
  description: 'Site coordination',
};
const id = '653000000000000000000001';
const timestamp = '2026-12-01T09:00:00.000Z';
const incident: Incident = {
  id,
  title: 'Gate sign missing',
  description: '<script>unsafe</script>',
  departmentId: department.id,
  priority: 'High',
  status: 'Open',
  assignedTo: null,
  location: null,
  resolvedAt: null,
  createdAt: timestamp,
  updatedAt: timestamp,
  version: 0,
  activityHistory: [{ action: 'Created', timestamp }],
};
const json = (data: unknown, status = 200) => new Response(JSON.stringify({ data }), { status });
const failure = (message: string, status = 503) =>
  new Response(JSON.stringify({ error: { message } }), { status });
const page = (data: Incident[] = []) =>
  new Response(
    JSON.stringify({
      data,
      meta: { page: 1, limit: 20, total: data.length, totalPages: data.length ? 1 : 0 },
    }),
  );
const dashboard = {
  total: 2,
  open: 1,
  inProgress: 0,
  resolved: 1,
  criticalUnresolved: 1,
  recent: [incident],
};
const fetcher = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>();
function defaultResponse(url: string): Response {
  if (url === '/api/departments') return json([department]);
  if (url === '/api/dashboard') return json(dashboard);
  if (url === '/api/incidents/' + id) return json(incident);
  if (url.startsWith('/api/incidents?')) return page([incident]);
  throw new Error('Unexpected request: ' + url);
}
function visit(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}
beforeEach(() => {
  fetcher.mockReset();
  fetcher.mockImplementation(async (url) => defaultResponse(url));
  vi.stubGlobal('fetch', fetcher);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('EventOps views', () => {
  it('renders actual dashboard counts including zero and the recent incident', async () => {
    visit('/');
    expect(await screen.findByRole('link', { name: incident.title })).toBeVisible();
    for (const [label, count] of [
      ['Total', 2],
      ['Open', 1],
      ['In Progress', 0],
      ['Resolved', 1],
      ['Critical unresolved', 1],
    ] as const) {
      const term = screen.getByText(label, { selector: 'dt' });
      expect(term.nextElementSibling).toHaveTextContent(String(count));
    }
  });
  it('announces loading and then empty dashboard without fake counts', async () => {
    let finish!: (response: Response) => void;
    fetcher.mockImplementation((url) =>
      url === '/api/dashboard'
        ? new Promise((resolve) => {
            finish = resolve;
          })
        : Promise.resolve(defaultResponse(url)),
    );
    visit('/');
    expect(screen.getByText('Loading incident totals…')).toBeVisible();
    expect(screen.queryByText('Total')).not.toBeInTheDocument();
    await act(async () =>
      finish(
        json({ total: 0, open: 0, inProgress: 0, resolved: 0, criticalUnresolved: 0, recent: [] }),
      ),
    );
    expect(await screen.findByText('No incidents yet')).toBeVisible();
  });
  it('retries a failed department read', async () => {
    fetcher.mockImplementationOnce(async () => failure('Database unavailable.'));
    visit('/departments');
    expect(await screen.findByRole('alert')).toHaveTextContent('Database unavailable.');
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByRole('heading', { name: department.name })).toBeVisible();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
  it('validates mandatory report fields and focuses the first invalid control', async () => {
    visit('/incidents/new');
    await screen.findByRole('option', { name: department.name });
    await userEvent.click(screen.getByRole('button', { name: 'Report incident' }));
    expect(screen.getByRole('textbox', { name: 'Title' })).toHaveFocus();
    expect(screen.getByRole('textbox', { name: 'Title' })).toHaveAttribute('aria-invalid', 'true');
    expect(fetcher.mock.calls.some(([, init]) => init?.method === 'POST')).toBe(false);
  });
  it('preserves the report after an uncertain write and prevents duplicate submission', async () => {
    let finish!: (response: Response) => void;
    fetcher.mockImplementation((url, init) =>
      init?.method === 'POST'
        ? new Promise((resolve) => {
            finish = resolve;
          })
        : Promise.resolve(defaultResponse(url)),
    );
    visit('/incidents/new');
    await screen.findByRole('option', { name: department.name });
    const user = userEvent.setup();
    await user.type(screen.getByRole('textbox', { name: 'Title' }), '  Delay  ');
    await user.type(screen.getByRole('textbox', { name: 'Description' }), 'Gate is closed');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Department' }), department.id);
    await user.selectOptions(screen.getByRole('combobox', { name: 'Priority' }), 'High');
    await user.dblClick(screen.getByRole('button', { name: 'Report incident' }));
    const posts = fetcher.mock.calls.filter(([, init]) => init?.method === 'POST');
    expect(posts).toHaveLength(1);
    expect(JSON.parse(String(posts[0][1]?.body))).toMatchObject({
      title: 'Delay',
      status: 'Open',
      assignedTo: null,
    });
    await act(async () => finish(failure('Database unavailable.')));
    expect(await screen.findByText('Unable to save incident')).toBeVisible();
    expect(screen.getByRole('textbox', { name: 'Title' })).toHaveValue('  Delay  ');
    expect(screen.getByRole('button', { name: 'Report incident' })).toBeDisabled();
    expect(screen.queryByText('Incident reported.')).not.toBeInTheDocument();
  });
  it('sends just changed fields and the current version, reports success after the response', async () => {
    const changed = { ...incident, status: 'In Progress', version: 1 };
    fetcher.mockImplementation(async (url, init) =>
      init?.method === 'PATCH' ? json(changed) : defaultResponse(url),
    );
    visit('/incidents/' + id + '/edit');
    await screen.findByRole('option', { name: department.name });
    const user = userEvent.setup();
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled();
    await user.selectOptions(screen.getByLabelText('Status'), 'In Progress');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(await screen.findByText('Incident updated.')).toBeVisible();
    const patch = fetcher.mock.calls.find(([, init]) => init?.method === 'PATCH')?.[1];
    expect(patch?.headers).toMatchObject({ 'X-Incident-Version': '0' });
    expect(JSON.parse(String(patch?.body))).toEqual({ status: 'In Progress' });
  });
  it('combines all submitted filters, encoding punctuation and resetting the page', async () => {
    visit('/incidents?page=3');
    await screen.findByRole('option', { name: department.name });
    const user = userEvent.setup();
    await user.type(
      screen.getByRole('textbox', { name: 'Search title or description' }),
      'Gate [[A]',
    );
    await user.selectOptions(screen.getByRole('combobox', { name: 'Department' }), department.id);
    await user.selectOptions(screen.getByRole('combobox', { name: 'Priority' }), 'High');
    await user.selectOptions(screen.getByLabelText('Status'), 'In Progress');
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    await waitFor(() => {
      const call = fetcher.mock.calls.find(([url]) => url.includes('Gate+%5BA%5D'));
      expect(call).toBeDefined();
      const params = new URLSearchParams(call![0].split('?')[1]);
      expect(Object.fromEntries(params)).toEqual({
        q: 'Gate [A]',
        departmentId: department.id,
        priority: 'High',
        status: 'In Progress',
        page: '1',
        limit: '20',
      });
    });
  });
  it('ignores obsolete search results even when a cancelled response arrives late', async () => {
    let finish!: (response: Response) => void;
    let signal: AbortSignal | null | undefined;
    fetcher.mockImplementation((url, init) => {
      if (url.startsWith('/api/incidents?') && !url.includes('q=')) {
        signal = init?.signal;
        return new Promise((resolve) => {
          finish = resolve;
        });
      }
      if (url.includes('q=missing')) return Promise.resolve(page());
      return Promise.resolve(defaultResponse(url));
    });
    visit('/incidents');
    const user = userEvent.setup();
    await user.type(
      screen.getByRole('textbox', { name: 'Search title or description' }),
      'missing',
    );
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    expect(await screen.findByText('No matching incidents')).toBeVisible();
    expect(signal?.aborted).toBe(true);
    await act(async () => finish(page([incident])));
    expect(screen.queryByRole('link', { name: incident.title })).not.toBeInTheDocument();
  });
  it('keeps stale edit draft and explicitly reconciles against the new revision', async () => {
    let reads = 0;
    fetcher.mockImplementation(async (url, init) => {
      if (init?.method === 'PATCH') return failure('Incident changed.', 409);
      if (url === '/api/incidents/' + id && reads++ > 0)
        return json({ ...incident, version: 1, location: 'South gate' });
      return defaultResponse(url);
    });
    visit('/incidents/' + id + '/edit');
    await screen.findByRole('option', { name: department.name });
    const user = userEvent.setup();
    await user.selectOptions(screen.getByLabelText('Status'), 'Resolved');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(await screen.findByText('Unable to save incident')).toBeVisible();
    expect(screen.getByLabelText('Status')).toHaveValue('Resolved');
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Review current detail' }));
    await user.click(await screen.findByRole('button', { name: 'Keep my changes and reconcile' }));
    expect(screen.getByLabelText('Location')).toHaveValue('South gate');
    expect(screen.getByLabelText('Status')).toHaveValue('Resolved');
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeEnabled();
  });
  it('renders newest history first, nulls and inert incident text', async () => {
    fetcher.mockImplementation(async (url) =>
      url === '/api/incidents/' + id
        ? json({
            ...incident,
            activityHistory: [
              ...incident.activityHistory,
              {
                action: 'Updated',
                field: 'status',
                previousValue: 'Open',
                newValue: 'In Progress',
                timestamp,
              },
            ],
          })
        : defaultResponse(url),
    );
    visit('/incidents/' + id);
    expect(await screen.findByText(incident.description)).toBeVisible();
    expect(screen.getByText('Unassigned')).toBeVisible();
    expect(screen.getByText('Not resolved')).toBeVisible();
    const items = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('Open → In Progress');
    expect(items[1]).toHaveTextContent('Incident created');
  });
  it('cancels deletion without a request, restores focus and confirms with versioned 204', async () => {
    fetcher.mockImplementation(async (url, init) =>
      init?.method === 'DELETE' ? new Response(null, { status: 204 }) : defaultResponse(url),
    );
    visit('/incidents/' + id);
    const user = userEvent.setup();
    const trigger = await screen.findByRole('button', { name: 'Delete' });
    await user.click(trigger);
    let dialog = screen.getByRole('dialog', { name: 'Delete incident?' });
    expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus();
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(trigger).toHaveFocus();
    expect(fetcher.mock.calls.some(([, init]) => init?.method === 'DELETE')).toBe(false);
    await user.click(trigger);
    dialog = screen.getByRole('dialog', { name: 'Delete incident?' });
    await user.click(within(dialog).getByRole('button', { name: 'Delete incident' }));
    expect(await screen.findByText('Incident deleted.')).toBeVisible();
    expect(fetcher.mock.calls.find(([, init]) => init?.method === 'DELETE')?.[1]?.headers).toEqual({
      'X-Incident-Version': '0',
    });
  });
  it('clears submit-time 404 edit recovery to the queue instead of retrying the deleted record', async () => {
    fetcher.mockImplementation(async (url, init) =>
      init?.method === 'PATCH'
        ? json({ error: { code: 'NOT_FOUND', message: 'Incident not found.' } }, 404)
        : defaultResponse(url),
    );
    visit('/incidents/' + id + '/edit');
    const user = userEvent.setup();
    const titleInput = await screen.findByLabelText(/Title/);
    await user.clear(titleInput);
    await user.type(titleInput, 'Renamed after remote delete');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    const alert = await screen.findByRole('alert');
    expect(within(alert).getByRole('link', { name: 'Back to incidents' })).toHaveAttribute(
      'href',
      '/incidents',
    );
    expect(within(alert).queryByRole('button', { name: 'Review current detail' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Cancel' })).toHaveAttribute('href', '/incidents');
  });
  it('displays Unassigned for null assignedTo in history and clears transient notice on navigation', async () => {
    fetcher.mockImplementation(async (url, init) => {
      if (init?.method === 'DELETE') return new Response(null, { status: 204 });
      if (url === '/api/incidents/' + id) {
        return json({
          ...incident,
          activityHistory: [
            { action: 'Created', timestamp },
            {
              action: 'Updated',
              field: 'assignedTo',
              previousValue: null,
              newValue: 'Audio team',
              timestamp,
            },
          ],
        });
      }
      return defaultResponse(url);
    });
    visit('/incidents/' + id);
    const items = within(await screen.findByRole('list')).getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('Unassigned → Audio team');
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    const dialog = screen.getByRole('dialog', { name: 'Delete incident?' });
    await user.click(within(dialog).getByRole('button', { name: 'Delete incident' }));
    expect(await screen.findByText('Incident deleted.')).toBeVisible();
    await user.click(screen.getByRole('link', { name: 'Dashboard' }));
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeVisible();
    expect(screen.queryByText('Incident deleted.')).toBeNull();
  });
});
