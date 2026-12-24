import { expect, test } from '@playwright/test';
import { fixtures, site } from './servers.ts';

test('every kind of answer carries the security headers', async ({ request }) => {
  const asset = /\/_astro\/[^"]+\.css/.exec(await (await request.get(fixtures.url)).text())![0];
  const answers = [
    await request.get(fixtures.url),
    await request.get(fixtures.url + asset),
    await request.get(`${fixtures.url}/no-such-page`),
    await request.get(`${fixtures.url}/%`),
    await request.post(`${fixtures.url}/enquiry`, { form: {}, headers: { origin: fixtures.url } }),
    await request.post(`${fixtures.url}/enquiry`, { form: {}, headers: { origin: 'https://evil.example' } }),
  ];
  expect(answers.map((answer) => answer.status())).toEqual([200, 200, 404, 400, 422, 403]);
  for (const answer of answers) {
    const headers = answer.headers();
    expect(headers['content-security-policy']).toContain("default-src 'none'");
    expect(headers['content-security-policy']).not.toContain('unsafe');
    expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(headers['strict-transport-security']).toBe('max-age=31536000');
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['referrer-policy']).toBe('same-origin');
    expect(headers['permissions-policy']).toContain('camera=()');
    expect(headers['set-cookie']).toBeUndefined();
    expect(headers['x-powered-by']).toBeUndefined();
  }
});

test('security.txt is there when an address is known, and absent when not', async ({ request }) => {
  const answer = await request.get(`${fixtures.url}/.well-known/security.txt`);
  expect(answer.headers()['content-type']).toMatch(/^text\/plain/);
  const text = await answer.text();
  expect(text).toContain('Contact: mailto:security@example.com');
  const expires = Date.parse(/^Expires: (.+)$/m.exec(text)![1]!);
  expect(expires).toBeGreaterThan(Date.now() + 30 * 86_400_000);
  expect(expires).toBeLessThan(Date.now() + 365 * 86_400_000);
  expect((await request.get(`${site.url}/.well-known/security.txt`)).status()).toBe(404);
});

test('the server does only two things: serve files and take the form', async ({ request }) => {
  for (const path of ['/_image?href=/social/home.jpg&w=4000&h=4000&f=avif', '/_server-islands/x', '/_actions/x', '/.env', '/..%2f..%2fserver/retention.json'])
    expect([400, 403, 404], path).toContain((await request.get(fixtures.url + path)).status());
});
