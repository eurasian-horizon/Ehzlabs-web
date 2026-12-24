import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

export const scan = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
};

export const overflow = (page: Page) =>
  page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    // Only what people can see: a part past the right edge is a real layout break.
    const wide = [...document.querySelectorAll('body *')]
      .filter((el) => !el.closest('.visually-hidden, thead, dialog:not([open]), details:not([open]) .panel'))
      .filter((el) => el.getBoundingClientRect().right > width + 1)
      .map((el) => `${el.tagName}.${el.className}`);
    return { scroll: document.documentElement.scrollWidth - width, wide };
  });

/** Safari on a Mac skips links with Tab alone, and reaches them with Option and Tab. */
export const tabKey = process.env['BROWSER'] === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';

/** Presses Tab to the end of the page. Every stop must be on screen with a visible outline. */
export async function tabThrough(page: Page): Promise<string[]> {
  const stops: string[] = [];
  for (let i = 0; i < 90; i++) {
    await page.keyboard.press(tabKey);
    const stop = await page.evaluate(async () => {
      // The browser scrolls a newly focused field into view on the next frames.
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const el = document.activeElement as HTMLElement;
      if (!el || el === document.body) return null;
      const shown = el.matches('input[type=radio]') ? el.nextElementSibling! : el;
      const style = getComputedStyle(shown);
      const box = shown.getBoundingClientRect();
      return {
        name: (el.closest('label') ?? el).textContent!.trim() || el.id,
        outlined: style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 3,
        onScreen: box.top >= 0 && box.bottom <= innerHeight && box.width > 0,
      };
    });
    if (!stop) break;
    expect(stop, stop.name).toMatchObject({ outlined: true, onScreen: true });
    stops.push(stop.name);
  }
  return stops;
}

/** 200% text size. Set from script, because the site's security policy blocks added style tags. */
export const doubleText = (page: Page) =>
  page.evaluate(() => void (document.documentElement.style.fontSize = '200%'));
