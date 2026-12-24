import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { known, slotsIn, slotsWithin } from '../src/lib/slots.ts';

test('a value with a missing fact counts as unknown', () => {
  assert.equal(known('[Region]'), undefined);
  assert.equal(known('Hosted in [Region]'), undefined);
  assert.equal(known(undefined), undefined);
  assert.equal(known('Frankfurt'), 'Frankfurt');
  assert.deepEqual(slotsIn('Array[0] and [1]'), []);
  assert.deepEqual(slotsWithin({ a: ['[One]', { b: 'x [Two] y' }], c: 3, d: null }), ['[One]', '[Two]']);
});

test('the launch check finds gaps that pages leave out', () => {
  const { stdout, status } = spawnSync('node', ['scripts/slots.ts'], { encoding: 'utf8' });
  if (status === 0) return assert.doesNotMatch(stdout, /\[/);
  assert.equal(status, 1);
  const source = stdout.split('Visible on built pages')[0]!;
  assert.match(source, /src\/(site\.ts|content|i18n)[^\n]*\[/);
});
