// Performance budgets, measured on a slow phone connection: 1.6 Mbit/s, 150 ms
// delay, processor slowed four times. Field figures need real visitors.
import { expect, test, type Page } from '@playwright/test';
import { globSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

test.skip(!!process.env['BROWSER'], 'The slow connection can only be imitated in Chrome');
test.describe.configure({ mode: 'serial' });

const pages = ['/', '/products/product-passports', '/portfolio', '/research/prove-origin', '/contact', '/regulations'];

async function slow(page: Page) {
  const session = await page.context().newCDPSession(page);
  await session.send('Network.enable');
  await session.send('Network.emulateNetworkConditions', {
    offline: false, latency: 150, downloadThroughput: 1_600_000 / 8, uploadThroughput: 750_000 / 8,
  });
  await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
}

test('JavaScript stays under 100 KB on every page', () => {
  for (const file of globSync('dist/client/**/*.html')) {
    const html = readFileSync(file, 'utf8');
    const bytes = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)]
      .reduce((sum, [, src]) => sum + gzipSync(readFileSync(`dist/client${src}`)).length, 0);
    expect(bytes, file).toBeLessThan(100_000);
  }
});

for (const path of pages) {
  test(`${path} is fast on a slow phone`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await slow(page);
    await page.addInitScript(() => {
      const seen = { lcp: 0, cls: 0 };
      Object.assign(window, { seen });
      new PerformanceObserver((list) => { seen.lcp = list.getEntries().at(-1)!.startTime; })
        .observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) seen.cls += (entry as PerformanceEntry & { value: number }).value;
      }).observe({ type: 'layout-shift', buffered: true });
    });
    let bytes = 0;
    page.on('response', (response) => void response.body().then((body) => (bytes += body.length)).catch(() => undefined));
    await page.goto(path, { waitUntil: 'networkidle' });
    const { lcp, cls } = await page.evaluate(() => (window as unknown as { seen: { lcp: number; cls: number } }).seen);
    console.log(`${path}: LCP ${Math.round(lcp)} ms, CLS ${cls.toFixed(3)}, ${bytes} bytes before compression`);
    expect(lcp).toBeGreaterThan(0);
    expect(lcp).toBeLessThan(2500);
    expect(cls).toBeLessThan(0.1);
    expect(bytes).toBeLessThan(500_000);
  });
}

test('the page answers a tap within 200 ms on a slow phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await slow(page);
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    const seen: number[] = [];
    Object.assign(window, { seen });
    new PerformanceObserver((list) => seen.push(...list.getEntries().map((entry) => entry.duration)))
      .observe({ type: 'event', durationThreshold: 16, buffered: true } as PerformanceObserverInit);
  });
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.keyboard.press('Escape');
  await page.locator('label', { hasText: 'Repairer' }).click();
  await page.locator('label', { hasText: 'Authority' }).click();
  await page.waitForTimeout(500);
  const slowest = Math.max(0, ...(await page.evaluate(() => (window as unknown as { seen: number[] }).seen)));
  console.log(`Slowest of four actions: ${slowest} ms`);
  expect(slowest).toBeLessThan(200);
});
