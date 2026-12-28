import { chromium } from 'playwright';

const now = Date.now();
const iso = (minutesAgo) => new Date(now - minutesAgo * 60_000).toISOString();
const cors = {
  'access-control-allow-origin': 'http://localhost:4000',
  'access-control-allow-credentials': 'true',
  'access-control-allow-headers': 'authorization,content-type,accept',
  'access-control-allow-methods': 'GET,POST,PATCH,DELETE,OPTIONS',
};

const freshSummary = () => ({
  unread: 12,
  urgent: [
    {
      id: 'n1',
      title: 'Critical result: Potassium',
      body: 'Amina Okello: potassium 6.8 mmol/L is above the critical limit. Review the result and act on it now before the next ward round starts, then call the ward.',
      actionUrl: '/patients/p1',
      type: 'lab_result',
      priority: 'critical',
      createdAt: iso(42),
    },
    {
      id: 'n2',
      title: 'Patient assigned to you',
      body: 'John Mukasa has been assigned to you for consultation.',
      actionUrl: '/queue/v1',
      type: 'queue',
      priority: 'high',
      createdAt: iso(95),
    },
  ],
  groups: [
    {
      module: 'lab',
      count: 3,
      latest: {
        id: 'n3',
        title: 'Lab results verified',
        body: 'All results for Grace Namata are verified.',
        actionUrl: '/lab',
        type: 'lab_result',
        priority: 'normal',
        createdAt: iso(30),
      },
    },
    {
      module: 'queue',
      count: 2,
      latest: {
        id: 'n4',
        title: 'New patient for the outpatient clinic',
        body: 'Peter Kato has been added to the outpatient clinic queue.',
        actionUrl: '/queue',
        type: 'queue',
        priority: 'normal',
        createdAt: iso(60 * 26),
      },
    },
  ],
  byModule: { lab: 3, queue: 4, patients: 1 },
  urls: ['/patients/p1', '/queue/v1', '/lab', '/queue', '/messages?with=u2'],
});

async function scenario(onboarded) {
  let user = {
    id: 'u-doc',
    username: 'amina.nakato',
    email: 'amina@demo.local',
    firstName: 'Amina',
    lastName: 'Nakato',
    role: 'doctor',
    department: 'outpatient_clinic',
    status: 'active',
    mustResetPassword: false,
    onboardedAt: onboarded ? iso(9999) : null,
    createdAt: iso(99999),
    updatedAt: iso(99999),
  };
  let summary = freshSummary();
  const calls = [];
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addCookies([{ name: 'rt', value: 'fake', domain: 'localhost', path: '/' }]);
  await context.route(/localhost:8000/, async (route) => {
    const req = route.request();
    const path = new URL(req.url()).pathname;
    const method = req.method();
    const json = (body) =>
      route.fulfill({
        status: 200,
        headers: { ...cors, 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
    if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: cors, body: '' });
    if (method !== 'GET') calls.push(`${method} ${path} ${req.postData() ?? ''}`.trim());
    if (path === '/auth/refresh') return json({ accessToken: 'fake', refreshToken: 'fake' });
    if (path === '/auth/me/onboarding') {
      user = { ...user, onboardedAt: new Date().toISOString() };
      return json(user);
    }
    if (path === '/auth/me') return json(user);
    if (path === '/notifications/me/stream') return route.fulfill({ status: 503, headers: cors, body: '' });
    if (path === '/notifications/me/summary') return json(summary);
    if (path === '/messages/unread') return json({ unread: 3 });
    if (path === '/messages/conversations')
      return json([
        {
          user: { id: 'u2', username: 'okello.peter', role: 'nurse' },
          lastMessage: { body: 'Bed 4 needs a review when you can', createdAt: iso(12), mine: false },
          unread: 2,
        },
      ]);
    if (path === '/messages/teams')
      return json([
        {
          team: 'pharmacy',
          label: 'Pharmacy',
          lastMessage: { body: 'ORS is back in stock', createdAt: iso(200), mine: false, senderName: 'sarah.p' },
          unread: 1,
        },
      ]);
    if (path === '/availability/me')
      return json({ current: { status: 'available', until: null, source: 'default' }, periods: [] });
    if (method === 'POST' && path === '/notifications/n2/read') {
      summary = { ...summary, unread: 11, urgent: summary.urgent.filter((n) => n.id !== 'n2') };
    }
    if (method === 'POST' && path === '/notifications/me/read-all') {
      summary = { unread: 0, urgent: [], groups: [], byModule: {}, urls: [] };
    }
    if (method === 'POST') return json({ updated: 1 });
    if (path.startsWith('/messages')) return json([]);
    return json({ items: [], total: 0, meta: { total: 0, page: 1, limit: 20, hasNextPage: false } });
  });

  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const drawer = page.getByRole('dialog', { name: 'While you were away' });
  const bell = page.locator('header button[aria-haspopup="dialog"]');
  const result = { onboarded };
  await page.goto('http://localhost:4000/notifications', { waitUntil: 'domcontentloaded' });

  if (!onboarded) {
    const tour = page.getByRole('dialog', { name: /Welcome to Metis Care/ });
    await tour.waitFor({ timeout: 60_000 });
    await page.waitForTimeout(3000);
    result.catchUpWhileTour = await drawer.isVisible();
    await page.getByRole('button', { name: 'Skip tour' }).click();
    await drawer.waitFor({ timeout: 20_000 });
    result.catchUpAfterTour = await drawer.isVisible();
    result.calls = calls;
    result.errors = errors;
    await browser.close();
    return result;
  }

  await drawer.waitFor({ timeout: 60_000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: 'zz-shot-1-open.png' });
  result.bell = await bell.getAttribute('aria-label');
  result.bellBadgeClass = await bell.locator('span').first().getAttribute('class');
  result.storage = await page.evaluate(() => Object.keys(sessionStorage));

  await drawer.getByRole('button', { name: 'Got it' }).nth(1).click();
  await page.waitForTimeout(1500);
  result.afterGotIt = (await drawer.innerText()).includes('Patient assigned to you') ? 'still there' : 'removed';
  await page.screenshot({ path: 'zz-shot-2-got-it.png' });

  await drawer.getByRole('button', { name: /^Lab/ }).click();
  await page.waitForURL('**/lab', { timeout: 30_000 });
  await page.waitForTimeout(2500);
  result.afterUpdateClick = { url: page.url(), drawerOpen: await drawer.isVisible() };

  await bell.click();
  await drawer.waitFor({ timeout: 15_000 });
  await drawer.getByRole('button', { name: /okello\.peter/ }).click();
  await page.waitForURL('**/messages?with=u2', { timeout: 30_000 });
  await page.waitForTimeout(2500);
  result.afterMessageClick = { url: page.url(), drawerOpen: await drawer.isVisible() };

  await page.locator('aside button[aria-label="Collapse sidebar"]').dispatchEvent('click');
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'zz-shot-3-collapsed.png' });
  result.collapsedTitles = await page
    .locator('aside nav a[title*="unread"]')
    .evaluateAll((links) => links.map((a) => a.getAttribute('title')));
  await page.locator('aside button[aria-label="Expand sidebar"]').dispatchEvent('click');
  await page.waitForTimeout(500);

  await bell.click();
  await drawer.waitFor({ timeout: 15_000 });
  await drawer.getByRole('button', { name: 'Mark all as read' }).click();
  await page.waitForTimeout(2000);
  result.afterMarkAll = (await drawer.innerText()).replace(/\n+/g, ' | ').slice(0, 400);
  await page.screenshot({ path: 'zz-shot-4-all-read.png' });

  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(6000);
  result.reopenedAfterReload = await drawer.isVisible();
  result.calls = calls;
  result.errors = errors;
  await browser.close();
  return result;
}

console.log(JSON.stringify([await scenario(true), await scenario(false)], null, 2));
