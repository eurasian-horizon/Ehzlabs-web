import { expect, test, type Locator } from '@playwright/test';
import { doubleText, overflow } from './helpers.ts';
import { fixtures } from './servers.ts';

/** Without a second argument, side by side or stacked are both fine as long as the value has room. */
async function checkRows(rows: Locator, stacked?: boolean) {
  const sizes = await rows.evaluateAll((items) => items.map((row) => {
    const label = row.querySelector('dt')!.getBoundingClientRect();
    const value = row.querySelector('dd')!.getBoundingClientRect();
    return {
      // Firefox rounds these edges apart by a fraction of a pixel.
      stacked: value.top >= label.bottom - 1,
      width: value.width,
      row: row.getBoundingClientRect().width,
    };
  }));
  expect(sizes.length).toBeGreaterThan(0);
  for (const size of sizes) {
    if (stacked !== undefined) expect(size.stacked).toBe(stacked);
    if (stacked) expect(size.width).toBeCloseTo(size.row, 0);
    if (stacked !== false) expect(size.width).toBeGreaterThanOrEqual(240);
  }
}

for (const width of [960, 1100, 1440]) {
  test(`headline and values have room at ${width} with normal and doubled text`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/', `${fixtures.url}/products/product-passports`]) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const rows = page.locator(path === '/' ? '.passport dl:visible > div' : '.facts > div');
      for (const doubled of [false, true]) {
        if (doubled) await doubleText(page);
        expect(await overflow(page), path).toEqual({ scroll: 0, wide: [] });
        if (doubled || width >= 1100) await checkRows(rows, path === '/' ? doubled : undefined);
        if (path !== '/') continue;
        const headline = await page.locator('h1').evaluate((heading) => {
          const box = heading.getBoundingClientRect();
          const style = getComputedStyle(heading);
          const photo = document.querySelector('.page-header .picture')!.getBoundingClientRect();
          return {
            width: box.width / parseFloat(style.fontSize),
            lines: Math.round(box.height / parseFloat(style.lineHeight)),
            stacked: photo.top >= box.bottom,
          };
        });
        expect(headline.width).toBeGreaterThanOrEqual(6);
        expect(headline.lines).toBeLessThanOrEqual(4);
        expect(headline.stacked).toBe(doubled);
      }
    }
  });
}

test('a wide article image and unbroken code fit at 320px with normal and doubled text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(`${fixtures.url}/insights/test-article`);
  const image = page.locator('article p img');
  const code = page.locator('article pre');
  expect((await code.innerText()).trim()).toMatch(/^\S{150}$/);
  for (const doubled of [false, true]) {
    if (doubled) await doubleText(page);
    const picture = await image.evaluate((img: HTMLImageElement) => ({
      original: img.naturalWidth,
      ratio: img.naturalWidth / img.naturalHeight,
      width: img.getBoundingClientRect().width,
      height: img.getBoundingClientRect().height,
      available: img.parentElement!.clientWidth,
    }));
    expect(picture.original).toBeGreaterThan(320);
    expect(picture.width).toBeLessThanOrEqual(picture.available);
    expect(picture.width / picture.height).toBeCloseTo(picture.ratio, 2);
    expect(await code.evaluate((pre) => pre.scrollWidth <= pre.clientWidth)).toBe(true);
    expect(await overflow(page)).toEqual({ scroll: 0, wide: [] });
  }
});
