import { expect, test } from '@playwright/test';
import { overflow, scan, tabThrough, doubleText, tabKey } from './helpers.ts';

const sizes = [
  { name: '1440', width: 1440, height: 900 },
  { name: '768', width: 768, height: 1024 },
  { name: '390', width: 390, height: 844 },
];

for (const { name, width, height } of sizes) {
  test(`accessibility scan at ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await scan(page);
    for (const view of ['Repairer', 'Authority']) {
      await page.getByRole('radio', { name: view }).check();
      await scan(page);
    }
  });
}

test('accessibility scan with the menu open', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu' }).click();
  await scan(page);
});

test('headline, buttons, photograph and deadlines fit in 1440 x 900', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('h1')).toHaveCount(1);
  for (const name of ['Ask for a demo', 'Open a sample passport'])
    await expect(page.getByRole('link', { name })).toBeInViewport({ ratio: 1 });
  const photo = page.locator('.page-header img');
  await expect(photo).toBeInViewport({ ratio: 1 });
  expect(await photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBeGreaterThan(600);
  await expect(page.locator('.deadlines')).toBeInViewport({ ratio: 1 });
});

test('drop-down menus open one at a time and close with Escape, a click elsewhere, or a choice', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const products = page.locator('summary', { hasText: 'Products' });
  const services = page.locator('summary', { hasText: 'Services' });
  const passport = page.locator('.panel').getByRole('link', { name: 'Digital product passports' });
  const review = page.locator('.panel').getByRole('link', { name: 'Security review' });
  await products.focus();
  await page.keyboard.press('Enter');
  await expect(passport).toBeVisible();
  await scan(page);
  await services.click();
  await expect(review).toBeVisible();
  await expect(passport).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(review).toBeHidden();
  await expect(services).toBeFocused();
  await services.click();
  await page.locator('.deadlines h2').click();
  await expect(review).toBeHidden();
  await services.click();
  await review.click();
  await expect(page).toHaveURL('/services/security-review');
});

test('the pump model compares two ways to the same flow', async ({ page }) => {
  await page.goto('/');
  const model = page.locator('.model');
  const verdict = model.getByRole('status');
  await expect(verdict).toHaveText('Full speed, valve open: the pump draws 10.5 kW.');
  await model.getByRole('button', { name: 'closing the valve' }).click();
  await expect(verdict).toHaveText('The pump draws 9.3 kW. Slowing the motor for the same flow, with the valve open, would take 4.9 kW.');
  await expect(model.locator('[data-out=flow]')).toHaveText('70');
  await model.getByRole('button', { name: 'slowing the motor' }).click();
  await expect(verdict).toHaveText('The pump draws 4.9 kW. Closing the valve for the same flow would take 9.3 kW.');
  await expect(model.locator('[data-out=flow]')).toHaveText('70');
  await expect(model.getByRole('button', { name: 'slowing the motor' })).toHaveAttribute('aria-pressed', 'true');
  await model.getByRole('button', { name: 'Reset to full flow' }).click();
  await expect(model.locator('[data-out=flow]')).toHaveText('100');
  const line = await model.locator('[data-line=pump]').getAttribute('d');
  await model.getByLabel('Motor speed').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(model.locator('[data-out=speed]')).toHaveText('99%');
  expect(await model.locator('[data-line=pump]').getAttribute('d')).not.toBe(line);
  await scan(page);
});

test('keyboard reaches everything in order and focus is visible', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const stops = await tabThrough(page);
  expect(stops.slice(0, 3)).toEqual(['Skip to content', 'Eurasian Horizon', 'Products']);
  for (const name of ['Talk to an engineer', 'Open a sample passport', 'All dates, with sources', 'Public',
    'closing the valve', 'pump-speed', 'AI engineering', 'See all research', 'email', 'message', 'Accessibility'])
    expect(stops).toContain(name);
});

test('skip link moves focus to the content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press(tabKey);
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
});

test('arrow keys switch the passport view', async ({ page }) => {
  await page.goto('/');
  const passport = page.locator('.passport');
  await page.getByRole('radio', { name: 'Public' }).focus();
  await expect(passport.locator('.closed:visible')).toHaveText(
    ['Visible to repairers and authorities', 'Only visible to authorities', 'Visible to repairers and authorities']);
  await page.keyboard.press('ArrowRight');
  await expect(passport.getByText('93%').locator('visible=true')).toHaveCount(1);
  await expect(passport.locator('[data-view=repairer]').getByText('93%')).toBeVisible();
  await expect(passport.locator('.closed:visible')).toHaveText(['Only visible to authorities']);
  await page.keyboard.press('ArrowRight');
  await expect(passport.locator('.closed:visible')).toHaveCount(0);
  await expect(passport.locator('[data-view=authority]').getByText('93%')).toBeVisible();
  await expect(passport.locator('[data-view=authority]').getByText('Sample test report (fictional)')).toBeVisible();
});

test('the phone sample shows both changing fields and links back to the product', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole('link', { name: 'Open a sample passport' }).click();
  const sample = page.locator('#sample-passport');
  await expect(sample.getByText('Only visible to authorities').locator('visible=true')).toBeInViewport({ ratio: 1 });
  for (const name of ['Public', 'Repairer', 'Authority']) {
    await sample.getByRole('radio', { name }).check();
    const changes = sample.locator('dl:visible > div').filter({ hasText: /State of health|Test reports/ });
    await expect(changes).toHaveCount(2);
    for (const value of await changes.locator('dd').all()) await expect(value).toBeInViewport({ ratio: 1 });
  }
  const link = sample.getByRole('link', { name: 'Explore digital product passports' });
  await expect(link).toHaveCSS('text-decoration-line', 'underline');
  await link.click();
  await expect(page).toHaveURL('/products/product-passports');
});

test('the phone menu keeps the offer on the enquiry', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/services/ai-engineering');
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('dialog').getByRole('link', { name: 'Talk to an engineer' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page).toHaveURL('/services/ai-engineering#contact');
  await expect(page.locator('#contact')).toBeInViewport();
  await expect(page.locator('#contact input[name=about]')).toHaveValue('ai-engineering');
});

test('without JavaScript the public view shows and views still switch', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  const views = page.locator('.passport dl:visible');
  await expect(page.locator('dl[data-view=public]')).toBeVisible();
  await expect(views).toHaveCount(1);
  await expect(page.locator('.model svg')).toBeVisible();
  await expect(page.getByText('The controls need JavaScript')).toBeVisible();
  await expect(page.locator('.model input:visible')).toHaveCount(0);
  await page.getByRole('radio', { name: 'Repairer' }).check();
  await expect(page.locator('dl[data-view=repairer]')).toBeVisible();
  await expect(views).toHaveCount(1);
  await context.close();
});

test('mobile menu opens, holds focus, and closes with Escape, Close and links', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const open = page.getByRole('button', { name: 'Menu' });
  const menu = page.getByRole('dialog');
  await open.focus();
  await page.keyboard.press('Enter');
  await expect(menu).toBeVisible();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press(tabKey);
    expect(await page.evaluate(() => {
      const el = document.activeElement!;
      return el === document.body || !!el.closest('dialog');
    })).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(open).toBeFocused();
  await open.click();
  await menu.getByRole('button', { name: 'Close' }).click();
  await expect(menu).toBeHidden();
  await open.click();
  await menu.getByRole('link', { name: 'Talk to an engineer' }).click();
  await expect(menu).toBeHidden();
  await expect(page.locator('#contact')).toBeInViewport();
});

test('menu works in browsers without command buttons', async ({ page }) => {
  await page.addInitScript(() => {
    Reflect.deleteProperty(HTMLButtonElement.prototype, 'commandForElement');
    // Drop the native behaviour too, so only the fallback can open the dialog.
    addEventListener('command', (event) => event.preventDefault(), true);
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
});

// 1280px at 400% zoom is a 320px viewport.
for (const width of [320, 390, 768, 1100, 1440, 1920]) {
  test(`nothing overflows at ${width}, at 200% text, or with long words`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    expect(await overflow(page)).toEqual({ scroll: 0, wide: [] });

    await doubleText(page);
    expect(await overflow(page), '200% text').toEqual({ scroll: 0, wide: [] });

    await page.reload();
    await page.evaluate(() => {
      const words = ['Lieferkettensorgfaltspflichtengesetz', 'Высокопроизводительная прослеживаемость'];
      document.querySelectorAll('li a, li p, h1, h2, h3, dd, dt, .button, summary, .presets button, label, label span')
        .forEach((el, i) => (el.textContent = words[i % 2]!));
    });
    expect(await overflow(page), 'long words').toEqual({ scroll: 0, wide: [] });
  });
}

for (const width of [390, 1440]) {
  test(`targets are at least 24px at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    const small = await page.evaluate(() =>
      [...document.querySelectorAll('a, button, input, textarea, summary')]
        .filter((el) => el.checkVisibility())
        .map((el) => ({ name: el.textContent!.trim() || el.id, box: el.getBoundingClientRect() }))
        .filter(({ box }) => box.width > 0 && (box.height < 24 || box.width < 24))
        .map(({ name, box }) => `${name} ${box.width}x${box.height}`));
    expect(small).toEqual([]);
  });
}

test('no third parties, cookies, inline code, errors or unprompted motion', async ({ page, context, baseURL }) => {
  const outside: string[] = [];
  const problems: string[] = [];
  page.on('request', (r) => { if (!r.url().startsWith(baseURL!)) outside.push(r.url()); });
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`); });
  await page.goto('/', { waitUntil: 'networkidle' });
  expect(outside).toEqual([]);
  expect(problems).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  expect(await page.locator('script:not([src]), style, [style], [onclick]').count()).toBe(0);
  const moving = await page.evaluate(() =>
    [...document.querySelectorAll('*')].filter((el) => {
      const s = getComputedStyle(el);
      return s.animationName !== 'none' || s.transitionDuration.split(', ').some((d) => d !== '0s');
    }).length);
  expect(moving).toBe(0);
});

test('page weight stays inside the budget and the layout does not shift', async ({ page }) => {
  let total = 0;
  let script = 0;
  page.on('response', async (r) => {
    const { responseBodySize } = await r.request().sizes();
    total += responseBodySize;
    if (r.request().resourceType() === 'script') script += responseBodySize;
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/', { waitUntil: 'networkidle' });
  const shift = await page.evaluate(() => new Promise<number>((resolve) => {
    let sum = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) sum += (entry as unknown as { value: number }).value;
    }).observe({ type: 'layout-shift', buffered: true });
    setTimeout(() => resolve(sum), 300);
  }));
  console.log(`total ${total} bytes, script ${script} bytes, layout shift ${shift}`);
  expect(total).toBeLessThan(500_000);
  expect(script).toBeLessThan(100_000);
  expect(shift).toBeLessThan(0.1);
});

test('the form cannot be sent while no enquiry address is set', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Send to an engineer' })).toBeDisabled();
  await expect(page.getByText('this form does not send yet')).toBeVisible();
  await expect(page.getByText('We keep your email')).toHaveCount(0);
});
