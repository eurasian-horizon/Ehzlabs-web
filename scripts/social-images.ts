// Draws the pictures shown when a page is shared, and saves them in
// public/social. Run it again after changing the logo, the colours or the words.
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';

const load = (path: string) => readFileSync(path).toString('base64');
const font = load('node_modules/@fontsource-variable/sofia-sans-semi-condensed/files/sofia-sans-semi-condensed-latin-wght-normal.woff2');
const logo = load('public/favicon.svg');
const pictures = {
  home: { text: 'Product passports and digital twins', photo: 'duisburg' },
  product: { text: 'Digital product passports, digital twins', photo: 'cars' },
  service: { text: 'Engineers who work on your systems', photo: 'robots' },
  research: { text: 'Open questions about product data', photo: 'rolling-mill' },
};
mkdirSync('public/social', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, { text, photo }] of Object.entries(pictures)) {
  await page.setContent(`<style>
    @font-face { font-family: S; src: url(data:font/woff2;base64,${font}); font-weight: 100 900 }
    body { margin: 0; height: 630px; display: grid; grid-template-columns: 640px 560px; font-family: S; background: #1b2250; color: #fff }
    main { display: flex; flex-direction: column; justify-content: space-between; padding: 64px }
    p { display: flex; align-items: center; gap: 20px; margin: 0; font-size: 38px; font-weight: 700 }
    p img { width: 60px; outline: 1px solid #5963a8 }
    h1 { margin: 0; font-size: 78px; font-weight: 700; letter-spacing: -.012em; line-height: 1.02 }
    .photo { width: 560px; height: 630px; object-fit: cover; border-bottom: 14px solid #f4c430; box-sizing: border-box }
  </style><main><p><img src="data:image/svg+xml;base64,${logo}">Eurasian Horizon</p><h1>${text}</h1></main>
  <img class="photo" src="data:image/jpeg;base64,${load(`src/assets/photos/${photo}.jpg`)}">`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `public/social/${name}.jpg`, type: 'jpeg', quality: 82 });
}
await browser.close();
