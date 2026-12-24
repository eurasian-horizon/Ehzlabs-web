import { expect, test } from '@playwright/test';
import { globSync, readFileSync } from 'node:fs';
import { passport, testServer } from '../scripts/test-server.ts';
import { overflow, scan, tabThrough, doubleText } from './helpers.ts';
import { enquiryDir, fixtures, site } from './servers.ts';

// Filtered portfolio pages share one template, so three stand for all of them.
const samples = ['/portfolio', '/portfolio/available', '/portfolio/in-research/dpp'];
const pathsOf = (dir: string) =>
  globSync('**/*.html', { cwd: `${dir}/client` })
    .map((file) => `/${file.replace(/\/?index\.html$|\.html$/, '')}`)
    .filter((path) => path !== '/' && (!path.startsWith('/portfolio') || samples.includes(path)));

for (const [name, server] of [['site', site], ['fixtures', fixtures]] as const) {
  for (const path of pathsOf(server.dir)) {
    test(`${name} ${path}: accessible, fits, loads nothing from outside`, async ({ page, context }) => {
      const problems: string[] = [];
      page.on('request', (r) => { if (!r.url().startsWith(server.url)) problems.push(r.url()); });
      page.on('console', (m) => { if (m.type() === 'error' && path !== '/404') problems.push(m.text()); });
      page.on('pageerror', (e) => problems.push(e.message));

      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(server.url + path);
      await scan(page);
      expect(await overflow(page), '1440').toEqual({ scroll: 0, wide: [] });
      await page.setViewportSize({ width: 390, height: 844 });
      await scan(page);
      expect(await overflow(page), '390').toEqual({ scroll: 0, wide: [] });
      await page.setViewportSize({ width: 320, height: 800 });
      expect(await overflow(page), '320').toEqual({ scroll: 0, wide: [] });
      const small = await page.evaluate(() =>
        [...document.querySelectorAll('a, button, input:not([type=hidden]), textarea')]
          .filter((el) => el.checkVisibility() && !el.closest('p')) // Links inside a sentence are exempt in WCAG 2.5.8.
          .map((el) => ({ name: el.textContent!.trim() || el.id, box: el.getBoundingClientRect() }))
          .filter(({ box }) => box.width > 0 && (box.height < 24 || box.width < 24))
          .map(({ name, box }) => `${name} ${box.width}x${box.height}`));
      expect(small, 'targets').toEqual([]);
      await doubleText(page);
      expect(await overflow(page), '200% text').toEqual({ scroll: 0, wide: [] });
      expect(problems).toEqual([]);
      expect(await context.cookies()).toEqual([]);
    });
  }
}

for (const path of pathsOf(site.dir)) {
  test(`site ${path}: works with a keyboard`, async ({ page }) => {
    await page.goto(path);
    expect((await tabThrough(page)).length).toBeGreaterThan(15);
  });
}

test('buttons keep their colours on every page with a form', async ({ page }) => {
  for (const path of ['/', '/contact', '/products/product-passports', '/research/eu']) {
    await page.goto(fixtures.url + path);
    const button = page.locator('form button');
    await expect(button, path).toHaveCSS('background-color', 'rgb(27, 34, 80)');
    await expect(button, path).toHaveCSS('color', 'rgb(255, 255, 255)');
  }
});

test('an unknown address shows the not found page with status 404', async ({ page }) => {
  const response = await page.goto('/no-such-page');
  expect(response!.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Page not found');
});

test('the phone header reaches local forms and Contact without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: site.url, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const action = page.getByRole('link', { name: 'Talk to an engineer' });
  await page.goto('/services/ai-engineering');
  await action.click();
  await expect(page).toHaveURL('/services/ai-engineering#contact');
  await expect(page.locator('#contact')).toBeInViewport();
  await page.goto('/trust');
  await action.click();
  await expect(page).toHaveURL('/contact');
  await action.click();
  await expect(page).toHaveURL('/contact#contact');
  await expect(page.getByLabel('Work email')).toBeInViewport();
  await context.close();
});

test('offer links are underlined before hover', async ({ page }) => {
  for (const [path, selector] of [['/', 'h3 a'], ['/products', '.row a'], ['/services', '.row a'], ['/portfolio', '.name a']] as const) {
    await page.goto(path);
    const links = page.locator(selector);
    expect(await links.count()).toBeGreaterThan(0);
    for (const link of await links.all()) {
      await expect(link).toHaveCSS('text-decoration-line', 'underline');
      await expect(link).toHaveCSS('text-decoration-thickness', '1px');
    }
  }
});

test('filters are plain links that work without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: site.url });
  const page = await context.newPage();
  await page.goto('/portfolio');
  const rows = page.locator('tbody tr');
  await expect(rows).toHaveCount(9);
  await page.getByRole('navigation', { name: 'Readiness' }).getByRole('link', { name: 'Available now' }).click();
  await expect(page).toHaveURL('/portfolio/available');
  await expect(rows).toHaveCount(2);
  await page.getByRole('navigation', { name: 'Capability' }).getByRole('link', { name: 'Blockchain' }).click();
  await expect(page).toHaveURL('/portfolio/available/blockchain');
  await expect(rows).toHaveCount(0);
  await page.getByRole('link', { name: 'Show everything' }).click();
  await expect(rows).toHaveCount(9);
  await page.goto('/portfolio/available/ai');
  const reset = page.getByRole('link', { name: 'Show everything' });
  await expect(reset).toBeVisible();
  await page.getByRole('link', { name: 'All stages' }).click();
  await expect(page).toHaveURL('/portfolio/ai');
  await expect(rows).toHaveCount(4);
  await reset.click();
  await expect(page).toHaveURL('/portfolio');
  await expect(rows).toHaveCount(9);
  await expect(reset).toHaveCount(0);
  await context.close();
});

test('while the form is off, the server refuses messages too', async ({ request }) => {
  const response = await request.post('/enquiry', {
    form: { email: 'ana@example.com', message: 'Hello' },
    headers: { origin: site.url },
  });
  expect(response.status()).toBe(503);
  expect(await response.text()).toContain('not connected yet, so nothing was sent');
});

test('the site passport tells the truth', async ({ page }) => {
  const stated = JSON.parse(readFileSync('src/data/site-passport.json', 'utf8')) as Record<string, number>;
  const server = await testServer(passport);
  try {
    const sizes: Promise<{ bytes: number; script: boolean }>[] = [];
    page.on('requestfinished', (request) => sizes.push(request.sizes().then(({ responseBodySize }) =>
      ({ bytes: responseBodySize, script: request.resourceType() === 'script' }))));
    await page.goto(server.url, { waitUntil: 'networkidle' });
    const measured = await Promise.all(sizes);
    const total = measured.reduce((sum, { bytes }) => sum + bytes, 0);
    const scripts = measured.reduce((sum, { script, bytes }) => sum + (script ? bytes : 0), 0);
    expect(Math.abs(total - stated['homepageBytes']!)).toBeLessThan(2000);
    expect(scripts).toBe(stated['scriptBytes']);
    expect(stated).toMatchObject({ thirdPartyRequests: 0, cookies: 0 });
    expect(stated['pages']).toBe(globSync(`${passport.dir}/client/**/*.html`).length);
  } finally {
    await server.close();
  }
});

test.describe('enquiry form', () => {
  test.describe.configure({ mode: 'serial' });
  test.use({ baseURL: fixtures.url });
  const stored = () =>
    globSync('????-??-??.expires-????-??-??.jsonl', { cwd: enquiryDir }).sort()
      .flatMap((file) => readFileSync(`${enquiryDir}/${file}`, 'utf8').split('\n').filter(Boolean))
      .map((line) => JSON.parse(line) as { email: string; message: string });

  test('a hidden autofill error keeps both fields and explains how to retry', async ({ page }) => {
    const before = stored().length;
    await page.goto('/contact');
    await page.getByLabel('Work email').fill('ana@example.com');
    await page.locator('#message').fill('Please help');
    await page.locator('#website').evaluate((input: HTMLInputElement) => (input.value = 'example.com'));
    const response = page.waitForResponse((response) => response.url().endsWith('/enquiry'));
    await page.getByRole('button', { name: 'Send to an engineer' }).click();
    expect((await response).status()).toBe(400);
    await expect(page.getByRole('alert')).toHaveText('Your browser filled a hidden field. Turn off autofill for this form and try again.');
    await expect(page.getByLabel('Work email')).toHaveValue('ana@example.com');
    await expect(page.locator('#message')).toHaveValue('Please help');
    await expect(page.locator('#website')).toHaveValue('');
    await expect(page.locator('.header .compact')).toHaveAttribute('href', '#contact');
    await expect(page.locator('#contact form')).toBeVisible();
    expect(stored()).toHaveLength(before);
  });

  test('shows errors beside the fields, keeps the text, then sends with an international address', async ({ page }) => {
    const before = stored().length;
    await page.goto('/products/product-passports');
    const field = page.getByLabel('Work email');
    await expect(field).toHaveAttribute('type', 'text');
    await expect(field).toHaveAttribute('inputmode', 'email');
    await expect(field).toHaveAttribute('autocomplete', 'email');
    await expect(field).toHaveAttribute('autocapitalize', 'off');
    await expect(field).toHaveAttribute('spellcheck', 'false');
    await expect(field).toHaveAttribute('maxlength', '254');
    expect(await field.evaluate((input: HTMLInputElement) => input.validity.valueMissing)).toBe(true);
    await page.getByLabel('Work email').fill('not-an-address');
    await page.getByLabel('What should the demo show?').fill('Our <b>batteries</b>');
    await page.getByRole('button', { name: 'Ask for a demo' }).click();
    await expect(page).toHaveURL('/enquiry');
    await expect(page).toHaveTitle(/not sent/);
    const email = page.getByLabel('Work email');
    await expect(email).toHaveValue('not-an-address');
    await expect(email).toBeFocused();
    await expect(email).toHaveAccessibleDescription('Enter a full address, such as name@company.com.');
    await expect(page.locator('h1')).toHaveText('Your message was not sent');
    await expect(page.getByLabel('What should the demo show?')).toHaveValue('Our <b>batteries</b>');
    await scan(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await scan(page);
    expect(stored().length).toBe(before);

    await email.fill('jürgen@müller.de');
    await page.getByRole('button', { name: 'Ask for a demo' }).click();
    await expect(page).toHaveURL('/contact/sent');
    await expect(page.locator('h1')).toHaveText('We have received your message');
    expect(stored().length).toBe(before + 1);
    expect(stored().at(-1)!.email).toBe('jürgen@müller.de');
    expect(stored().at(-1)!.message).toBe('About: Passport test product\n\nOur <b>batteries</b>');
  });

  test('visiting the form address directly leads to the contact page', async ({ page }) => {
    await page.goto('/enquiry');
    await expect(page).toHaveURL('/contact');
  });
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`selection and keyboard focus stand out in ${colorScheme} high contrast`, async ({ browser }) => {
    test.skip(!!process.env['BROWSER'], 'High contrast can only be imitated in Chrome');
    const context = await browser.newContext({ forcedColors: 'active', colorScheme });
    const page = await context.newPage();
    await page.goto(`${site.url}/portfolio/available`);
    const canvasText = await page.locator('body').evaluate((body) => getComputedStyle(body).color);
    const filters = page.getByRole('navigation', { name: 'Readiness' });
    const colour = (name: string) =>
      filters.getByRole('link', { name }).evaluate((link) => getComputedStyle(link).backgroundColor);
    expect(await colour('Available now')).not.toBe(await colour('In research'));
    await filters.getByRole('link', { name: 'All stages' }).focus();
    await page.keyboard.press('Tab');
    const selected = filters.getByRole('link', { name: 'Available now' });
    await expect(selected).toBeFocused();
    await expect(selected).toHaveCSS('outline-style', 'solid');
    await expect(selected).toHaveCSS('outline-color', canvasText);

    await page.goto(site.url);
    await page.getByRole('radio', { name: 'Public' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('radio', { name: 'Repairer' })).toBeFocused();
    const view = page.locator('.passport input:checked + span');
    await expect(view).toHaveText('Repairer');
    const background = await page.locator('.passport input[value=public] + span').evaluate((el) => getComputedStyle(el).backgroundColor);
    await expect(view).not.toHaveCSS('background-color', background);

    // The two lines of the chart differ by shape, and its numbers use the reader's own text colour.
    const model = page.locator('[data-pump]');
    await expect(model.locator('.ticks')).toHaveCSS('fill', canvasText);
    await expect(model.locator('.line.pump')).toHaveCSS('stroke-dasharray', 'none');
    await expect(model.locator('.line.pipe')).not.toHaveCSS('stroke-dasharray', 'none');
    await expect(view).toHaveCSS('outline-style', 'solid');
    await expect(view).toHaveCSS('outline-color', canvasText);
    await context.close();
  });
}

test('refuses other websites, oversized messages and floods', async ({ request }) => {
  const server = await testServer({ dir: fixtures.dir, port: 4330 });
  try {
    const send = (headers: Record<string, string>, message = 'Hello') =>
      request.post(`${server.url}/enquiry`, { form: { email: 'ana@example.com', message }, headers, maxRedirects: 0 });
    const own = { origin: server.url };
    expect((await send({ origin: 'https://evil.example' })).status()).toBe(403);
    expect((await send(own, 'x'.repeat(100_000))).status()).toBe(400);
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) statuses.push((await send(own)).status());
    expect(statuses).toEqual([303, 303, 303, 303, 303, 429]);
    expect((await send({ ...own, 'x-forwarded-for': '203.0.113.9' })).status()).toBe(429);
  } finally {
    await server.close();
  }
});
