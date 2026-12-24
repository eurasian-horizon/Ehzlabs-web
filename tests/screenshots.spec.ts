// Saves pictures to screenshots/ for comparison with the mockups. Asserts nothing.
import { test } from '@playwright/test';
import { fixtures, site } from './servers.ts';

const pages = {
  home: site.url,
  product: `${site.url}/products/product-passports`,
  products: `${site.url}/products`,
  service: `${site.url}/services/ai-engineering`,
  twins: `${site.url}/products/digital-twins`,
  regulations: `${site.url}/regulations`,
  services: `${site.url}/services`,
  research: `${site.url}/research`,
  project: `${site.url}/research/prove-origin`,
  portfolio: `${site.url}/portfolio`,
  trust: `${site.url}/trust`,
  company: `${site.url}/company`,
  contact: `${site.url}/contact`,
  privacy: `${site.url}/privacy`,
  'fixture-eu-project': `${fixtures.url}/research/eu`,
  'fixture-contact': `${fixtures.url}/contact`,
  'fixture-article': `${fixtures.url}/insights/test-article`,
};
const sizes = [[1440, 900], [768, 1024], [390, 844]] as const;

for (const [name, url] of Object.entries(pages)) {
  test(`screenshots of ${name}`, async ({ page }) => {
    for (const [width, height] of name === 'home' ? sizes : [sizes[0], sizes[2]]) {
      await page.setViewportSize({ width, height });
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.screenshot({ path: `screenshots/${name}-${width}.png`, fullPage: true });
    }
  });
}

test('screenshot of the phone menu', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.screenshot({ path: 'screenshots/menu-390.png' });
});
