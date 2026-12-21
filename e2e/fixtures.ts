import { randomUUID } from 'node:crypto';
import { test as base, expect, type APIRequestContext, type Page } from '@playwright/test';
import type { DashboardData, Department, Incident, IncidentFields } from '../client/src/api';

export class Incidents {
  readonly suffix = ` [E2E-${randomUUID().slice(0, 8)}]`;
  private readonly ids = new Set<string>();
  departments: Department[] = [];

  constructor(private readonly request: APIRequestContext) {}

  title(text: string) {
    return text + this.suffix;
  }

  department(name: string) {
    const department = this.departments.find((record) => record.name === name);
    if (!department) throw new Error(`Missing seeded department: ${name}`);
    return department.id;
  }

  async ready() {
    const health = await this.request.get('/api/health');
    expect(health.status()).toBe(200);
    const response = await this.request.get('/api/departments');
    expect(response.status()).toBe(200);
    this.departments = (await response.json()).data;
    expect(this.departments).toHaveLength(6);
  }

  track(incident: Incident) {
    expect(incident.title).toContain(this.suffix);
    expect(incident.id).toMatch(/^[a-f0-9]{24}$/);
    this.ids.add(incident.id);
  }

  async create(text: string, fields: Partial<IncidentFields> = {}): Promise<Incident> {
    const response = await this.request.post('/api/incidents', {
      data: {
        title: this.title(text),
        description: 'Synthetic coordination drill for browser verification.',
        departmentId: this.department('Operations'),
        priority: 'High',
        ...fields,
      },
    });
    expect(response.status()).toBe(201);
    const incident: Incident = (await response.json()).data;
    this.track(incident);
    return incident;
  }

  async get(id: string): Promise<Incident> {
    const response = await this.request.get(`/api/incidents/${id}`);
    expect(response.status()).toBe(200);
    return (await response.json()).data;
  }

  async dashboard(): Promise<DashboardData> {
    const response = await this.request.get('/api/dashboard');
    expect(response.status()).toBe(200);
    return (await response.json()).data;
  }

  async status(id: string) {
    return (await this.request.get(`/api/incidents/${id}`)).status();
  }

  async cleanup() {
    for (const id of this.ids) {
      const response = await this.request.get(`/api/incidents/${id}`);
      if (response.status() === 404) continue;
      expect(response.status()).toBe(200);
      const incident: Incident = (await response.json()).data;
      expect(incident.title).toContain(this.suffix);
      expect(incident.id).toBe(id);
      const deletion = await this.request.delete(`/api/incidents/${id}`, {
        headers: { 'X-Incident-Version': String(incident.version) },
      });
      expect(deletion.status()).toBe(204);
    }
  }
}

export const test = base.extend<{
  incidents: Incidents;
  browserErrors: Array<{ message: string; url: string }>;
}>({
  incidents: async ({ request }, use) => {
    const incidents = new Incidents(request);
    await incidents.ready();
    try {
      await use(incidents);
    } finally {
      await incidents.cleanup();
    }
  },
  browserErrors: [
    async ({ page }, use) => {
      const errors: Array<{ message: string; url: string }> = [];
      page.on('pageerror', (error) => errors.push({ message: error.message, url: 'pageerror' }));
      page.on('console', (message) => {
        if (message.type() === 'error')
          errors.push({ message: message.text(), url: message.location().url });
      });
      await use(errors);
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

export async function submitReport(
  page: Page,
  incidents: Incidents,
  title: string,
  description: string,
) {
  await page.locator('header').getByRole('link', { name: 'Report incident' }).click();
  await page.getByLabel('Title').fill(title);
  await page.getByLabel('Description').fill(description);
  await page.getByLabel('Department').selectOption({ label: 'Operations' });
  await page.getByLabel('Priority').selectOption({ label: 'Critical' });
  await noPageOverflow(page);
  const responsePromise = page
    .waitForResponse(
      (response) =>
        response.request().method() === 'POST' &&
        new URL(response.url()).pathname === '/api/incidents',
    )
    .then(async (response) => {
      expect(response.status()).toBe(201);
      const incident: Incident = (await response.json()).data;
      incidents.track(incident);
      return incident;
    });
  await page.getByRole('button', { name: 'Report incident' }).click();
  const incident = await responsePromise;
  await expect(page.getByRole('heading', { name: title })).toBeVisible();
  return incident;
}

export async function editIncident(
  page: Page,
  incident: Incident,
  fields: { status?: string; assignedTo?: string; location?: string },
) {
  await page.getByRole('link', { name: 'Edit', exact: true }).click();
  if (fields.status) await page.getByLabel('Status').selectOption({ label: fields.status });
  if (fields.assignedTo) await page.getByLabel('Assigned to').fill(fields.assignedTo);
  if (fields.location) await page.getByLabel('Location').fill(fields.location);
  const [response] = await Promise.all([
    page.waitForResponse(
      (response) =>
        response.request().method() === 'PATCH' &&
        new URL(response.url()).pathname === `/api/incidents/${incident.id}`,
    ),
    page.getByRole('button', { name: 'Save changes' }).click(),
  ]);
  expect(response.status()).toBe(200);
  expect(response.request().headers()['x-incident-version']).toBe(String(incident.version));
  await expect(page.getByRole('heading', { name: incident.title })).toBeVisible();
  return (await response.json()).data as Incident;
}

export async function dashboardMetric(page: Page, label: string, value: number) {
  await expect(
    page
      .locator('dt')
      .filter({ hasText: new RegExp(`^${label}$`, 'i') })
      .locator('xpath=following-sibling::dd[1]'),
  ).toHaveText(String(value));
}

export async function noPageOverflow(page: Page) {
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
    .toBe(true);
}
