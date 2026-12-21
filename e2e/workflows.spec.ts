import { expect, type Page } from '@playwright/test';
import { dashboardMetric, editIncident, noPageOverflow, submitReport, test } from './fixtures';

const queue = (page: Page) =>
  page.getByRole('navigation').getByRole('link', { name: 'Incidents', exact: true });
const dashboard = (page: Page) =>
  page.getByRole('navigation').getByRole('link', { name: 'Dashboard', exact: true });

async function capture(page: Page, name: string) {
  if (!process.env.CI) {
    await page.screenshot({ path: `docs/evidence/testing/${name}.png`, fullPage: true });
  }
}

test('E1: report from dashboard, save and inspect real creation', async ({ page, incidents }) => {
  const baseline = await incidents.dashboard();
  await page.goto('/');
  await dashboardMetric(page, 'Total', baseline.total);
  const title = incidents.title('East gate signage drill');
  const description = 'Replace the temporary directional sign near the entrance.';
  const incident = await submitReport(page, incidents, title, description);
  await expect(page).toHaveURL(new RegExp(`/incidents/${incident.id}$`));
  await expect(page.getByText(description, { exact: true })).toBeVisible();
  await expect(page.getByText('Operations', { exact: true })).toBeVisible();
  await expect(page.getByText('Critical', { exact: true })).toBeVisible();
  await expect(page.getByText('Open', { exact: true })).toBeVisible();
  await expect(page.getByText('Incident created', { exact: true })).toBeVisible();
  const stored = await incidents.get(incident.id);
  expect(stored).toEqual(incident);
  expect(stored).toMatchObject({
    title,
    description,
    departmentId: incidents.department('Operations'),
    priority: 'Critical',
    status: 'Open',
    version: 0,
    resolvedAt: null,
  });
  expect(stored.createdAt).toBe(stored.updatedAt);
  expect(stored.activityHistory).toEqual([{ action: 'Created', timestamp: stored.createdAt }]);
  await expect(page.locator(`time[datetime="${stored.createdAt}"]`).first()).toBeVisible();
  expect((await incidents.dashboard()).total).toBe(baseline.total + 1);
  await capture(page, 'e1-created-detail');
});

test('E2: combine literal search and three filters across pages, then clear', async ({
  page,
  incidents,
}) => {
  // The shared suffix isolates the fixture from unrelated database records.
  const term = incidents.suffix.trim();
  const matching = [];
  for (let index = 1; index <= 21; index++) {
    matching.push(await incidents.create(`Queue drill ${String(index).padStart(2, '0')}`));
  }
  await incidents.create('Other department', { departmentId: incidents.department('Security') });
  await incidents.create('Other priority', { priority: 'Medium' });
  await incidents.create('Other status', { status: 'Resolved' });
  await page.goto('/incidents');
  await page.getByLabel('Search title or description').fill(term.toLowerCase());
  await page
    .getByRole('form', { name: 'Filter incidents' })
    .getByLabel('Department')
    .selectOption({ label: 'Operations' });
  await page
    .getByRole('form', { name: 'Filter incidents' })
    .getByLabel('Priority')
    .selectOption({ label: 'High' });
  await page
    .getByRole('form', { name: 'Filter incidents' })
    .getByLabel('Status')
    .selectOption({ label: 'Open' });
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(page.getByText(/\b21 results?\b/i)).toBeVisible();
  const titles = page.getByRole('link', { name: /^Queue drill / });
  await expect(titles).toHaveCount(20);
  const firstPage = await titles.allTextContents();
  expect(firstPage).toEqual(
    matching
      .slice(1)
      .reverse()
      .map((item) => item.title),
  );
  await expect(page.getByRole('link', { name: /^Other / })).toHaveCount(0);
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(titles).toHaveCount(1);
  await expect(titles).toHaveText(matching[0]!.title);
  await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled();
  await expect(
    page.getByRole('form', { name: 'Filter incidents' }).getByLabel('Status'),
  ).toHaveValue('Open');
  await expect(page.getByLabel('Search title or description')).toHaveValue(term.toLowerCase());
  await page.getByLabel('Search title or description').fill(`${term} no-match`);
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'No matching incidents' })).toBeVisible();
  await expect(titles).toHaveCount(0);
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  await expect(page.getByLabel('Search title or description')).toHaveValue('');
  await expect(
    page.getByRole('form', { name: 'Filter incidents' }).getByLabel('Department'),
  ).toHaveValue('');
  await expect(
    page.getByRole('form', { name: 'Filter incidents' }).getByLabel('Priority'),
  ).toHaveValue('');
  await expect(
    page.getByRole('form', { name: 'Filter incidents' }).getByLabel('Status'),
  ).toHaveValue('');
  await expect(page.getByRole('link', { name: /^Other / }).first()).toBeVisible();
});

test('E3: assign, progress, resolve and reopen with real timestamps and history', async ({
  page,
  incidents,
}) => {
  const initial = await incidents.create('Radio relay drill');
  await page.goto(`/incidents/${initial.id}`);
  const progress = await editIncident(page, initial, {
    status: 'In Progress',
    assignedTo: 'Radio response team',
  });
  expect(progress.version).toBe(1);
  expect(progress.status).toBe('In Progress');
  expect(progress.assignedTo).toBe('Radio response team');
  expect(progress.resolvedAt).toBeNull();
  await expect(page.getByText('Radio response team', { exact: true }).first()).toBeVisible();
  const resolved = await editIncident(page, progress, { status: 'Resolved' });
  expect(resolved.version).toBe(2);
  expect(resolved.resolvedAt).toBe(resolved.updatedAt);
  expect(resolved.resolvedAt).not.toBeNull();
  await expect(
    page
      .locator('dt')
      .filter({ hasText: /^Resolved$/ })
      .locator('xpath=following-sibling::dd[1]')
      .locator(`time[datetime="${resolved.resolvedAt}"]`),
  ).toBeVisible();
  await capture(page, 'e3-resolved-history');
  const reopened = await editIncident(page, resolved, { status: 'Open' });
  expect(reopened.version).toBe(3);
  expect(reopened.resolvedAt).toBeNull();
  expect(reopened.activityHistory).toEqual([
    { action: 'Created', timestamp: initial.createdAt },
    ...[
      { field: 'status', previousValue: 'Open', newValue: 'In Progress' },
      { field: 'assignedTo', previousValue: null, newValue: 'Radio response team' },
    ].map((event) => ({ action: 'Updated', timestamp: progress.updatedAt, ...event })),
    {
      action: 'Updated',
      field: 'status',
      previousValue: 'In Progress',
      newValue: 'Resolved',
      timestamp: resolved.updatedAt,
    },
    {
      action: 'Updated',
      field: 'status',
      previousValue: 'Resolved',
      newValue: 'Open',
      timestamp: reopened.updatedAt,
    },
  ]);
  expect(await incidents.get(initial.id)).toEqual(reopened);
  await expect(page.getByText('Not resolved', { exact: true })).toBeVisible();
  await expect(page.getByText(/Resolved.*Open/).first()).toBeVisible();
});

test('E4: hard refresh and navigate through another screen to the persisted detail', async ({
  page,
  incidents,
}) => {
  const initial = await incidents.create('Supply pickup drill');
  await page.goto(`/incidents/${initial.id}`);
  const updated = await editIncident(page, initial, { location: 'South staging area' });
  await page.reload();
  await expect(page.getByRole('heading', { name: initial.title, exact: true })).toBeVisible();
  await expect(page.getByText('South staging area', { exact: true }).first()).toBeVisible();
  await page.getByRole('navigation').getByRole('link', { name: 'Departments' }).click();
  await expect(page.getByRole('heading', { name: 'Departments', exact: true })).toBeVisible();
  await expect(page.getByText('Operations', { exact: true })).toBeVisible();
  await queue(page).click();
  await page.getByLabel('Search title or description').fill(incidents.suffix.trim());
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await page.getByRole('link', { name: initial.title, exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/incidents/${initial.id}$`));
  await expect(page.getByText('South staging area', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('Incident created', { exact: true })).toBeVisible();
  expect(await incidents.get(initial.id)).toEqual(updated);
});

test('E5: cancel, confirm deletion, then refresh list and dashboard counts', async ({
  page,
  incidents,
}) => {
  const before = await incidents.dashboard();
  const incident = await incidents.create('Crowd routing drill', { priority: 'Critical' });
  await page.goto('/');
  await dashboardMetric(page, 'Total', before.total + 1);
  await dashboardMetric(page, 'Open', before.open + 1);
  await dashboardMetric(page, 'Critical unresolved', before.criticalUnresolved + 1);
  await page.getByRole('link', { name: incident.title, exact: true }).click();
  const trigger = page.getByRole('button', { name: 'Delete', exact: true });
  let deletes = 0;
  page.on('request', (request) => {
    if (request.method() === 'DELETE') deletes++;
  });
  await trigger.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toHaveAccessibleName(/delete incident/i);
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  expect(deletes).toBe(0);
  expect(await incidents.get(incident.id)).toEqual(incident);
  await trigger.click();
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  expect(deletes).toBe(0);
  await trigger.click();
  const [deletion] = await Promise.all([
    page.waitForResponse(
      (response) =>
        response.request().method() === 'DELETE' &&
        new URL(response.url()).pathname === `/api/incidents/${incident.id}`,
    ),
    dialog.getByRole('button', { name: 'Delete incident', exact: true }).click(),
  ]);
  expect(deletion.status()).toBe(204);
  expect(deletion.request().headers()['x-incident-version']).toBe('0');
  await expect(page.getByRole('heading', { name: 'Incidents', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Incidents', exact: true })).toBeVisible();
  await expect(page.getByText(/\b\d+ results?\b/i)).toBeVisible();
  await expect(page.getByRole('link', { name: incident.title, exact: true })).toHaveCount(0);
  expect(await incidents.status(incident.id)).toBe(404);
  expect(deletes).toBe(1);
  await dashboard(page).click();
  await dashboardMetric(page, 'Total', before.total);
  await dashboardMetric(page, 'Open', before.open);
  await dashboardMetric(page, 'In Progress', before.inProgress);
  await dashboardMetric(page, 'Resolved', before.resolved);
  await dashboardMetric(page, 'Critical unresolved', before.criticalUnresolved);
  expect(await incidents.dashboard()).toEqual(before);
});

for (const [number, width] of [375, 768, 1440].entries()) {
  test(`V${number + 1}: ${width}px lifecycle, controls and no horizontal overflow`, async ({
    page,
    incidents,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await dashboardMetric(page, 'Total', (await incidents.dashboard()).total);
    await noPageOverflow(page);
    const title = incidents.title('Long safety check ' + 'EquipmentVerification'.repeat(4));
    const description =
      'Check temporary communications equipment. ' + 'LongUnbrokenDescription'.repeat(40);
    const created = await submitReport(page, incidents, title, description);
    await noPageOverflow(page);
    const resolved = await editIncident(page, created, { status: 'Resolved' });
    expect(resolved.resolvedAt).not.toBeNull();
    await noPageOverflow(page);
    await capture(page, `v${number + 1}-${width}-detail`);
    await queue(page).click();
    const term = incidents.suffix.trim();
    await page.getByLabel('Search title or description').fill(term);
    const [filtered] = await Promise.all([
      page.waitForResponse((response) => {
        const url = new URL(response.url());
        return url.pathname === '/api/incidents' && url.searchParams.get('q') === term;
      }),
      page.getByRole('button', { name: 'Apply', exact: true }).click(),
    ]);
    expect(filtered.status()).toBe(200);
    await expect.poll(() => new URL(page.url()).searchParams.get('q')).toBe(term);
    await expect(page.getByText('1 result', { exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: title, exact: true })).toBeVisible();
    await noPageOverflow(page);
    const target = page.getByRole('button', { name: 'Apply', exact: true });
    expect((await target.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await target.focus();
    await page.keyboard.press('Tab');
    const clear = page.getByRole('button', { name: 'Clear', exact: true });
    await expect(clear).toBeFocused();
    expect(
      await clear.evaluate((element) => {
        const style = getComputedStyle(element);
        return style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2;
      }),
    ).toBe(true);
    await capture(page, `v${number + 1}-${width}-queue`);
    await page.getByRole('link', { name: title, exact: true }).click();
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(dialog.getByRole('button', { name: 'Delete incident' })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
    await noPageOverflow(page);
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
    await dashboard(page).click();
    await dashboardMetric(page, 'Resolved', (await incidents.dashboard()).resolved);
    await noPageOverflow(page);
    await capture(page, `v${number + 1}-${width}-dashboard`);
    await page.getByRole('link', { name: title, exact: true }).click();
    const reopened = await editIncident(page, resolved, { status: 'In Progress' });
    expect(reopened.resolvedAt).toBeNull();
    await noPageOverflow(page);
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    const [deletion] = await Promise.all([
      page.waitForResponse(
        (response) =>
          response.request().method() === 'DELETE' &&
          new URL(response.url()).pathname === `/api/incidents/${created.id}`,
      ),
      dialog.getByRole('button', { name: 'Delete incident', exact: true }).click(),
    ]);
    expect(deletion.status()).toBe(204);
    expect(await incidents.status(created.id)).toBe(404);
  });
}

test('E6: dashboard loading, a client network failure and real retry', async ({
  page,
  incidents,
  browserErrors,
}) => {
  const baseline = await incidents.dashboard();
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/api/dashboard', async (route) => {
    await pending;
    await route.abort('failed');
  });
  try {
    await page.goto('/');
    const totals = page.getByRole('region', { name: 'Incident totals' });
    await expect(totals).toHaveAttribute('aria-busy', 'true');
    await expect(totals.getByRole('status')).toHaveText(/Loading incident totals/);
    await expect(totals.locator('dd')).toHaveCount(0);
  } finally {
    release();
  }
  const alert = page.getByRole('alert');
  await expect(alert).toContainText('Unable to load dashboard');
  await expect(page.locator('dt').filter({ hasText: /^Total$/ })).toHaveCount(0);
  await page.unroute('**/api/dashboard');
  await alert.getByRole('button', { name: 'Retry' }).click();
  await dashboardMetric(page, 'Total', baseline.total);
  await expect(alert).toHaveCount(0);
  // Only the deliberately aborted dashboard read may produce a browser resource error.
  for (let index = browserErrors.length - 1; index >= 0; index--) {
    const error = browserErrors[index]!;
    if (
      error.message === 'Failed to load resource: net::ERR_FAILED' &&
      error.url.endsWith('/api/dashboard')
    )
      browserErrors.splice(index, 1);
  }
});

test('E7: invalid report focuses the first field and preserves entered data', async ({
  page,
  incidents,
}) => {
  const baseline = await incidents.dashboard();
  await page.goto('/incidents/new');
  const submit = page.getByRole('button', { name: 'Report incident', exact: true });
  await expect(submit).toBeEnabled();
  let posts = 0;
  page.on('request', (request) => {
    if (request.method() === 'POST') posts++;
  });
  await page.getByLabel('Description').fill('Synthetic draft without a title.');
  await submit.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('alert')).toHaveText(/Check the highlighted fields/);
  await expect(page.getByLabel('Title')).toBeFocused();
  await expect(page.getByLabel('Title')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByLabel('Title')).toHaveAccessibleDescription('This field is required.');
  await expect(page.getByLabel('Description')).toHaveValue('Synthetic draft without a title.');
  expect(posts).toBe(0);
  expect(await incidents.dashboard()).toEqual(baseline);
  await capture(page, 'e7-validation');
});
