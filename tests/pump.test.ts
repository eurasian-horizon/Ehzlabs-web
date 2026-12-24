import assert from 'node:assert/strict';
import { test } from 'node:test';
import { operatingPoint, pipeHead, pumpHead, speedFor, valveFor } from '../src/lib/pump.ts';

const close = (actual: number, expected: number, message?: string) =>
  assert.ok(Math.abs(actual - expected) < 1e-6 * Math.max(1, Math.abs(expected)), message ?? `${actual} is not ${expected}`);

test('the pump settles where both lines meet', () => {
  for (const speed of [0.6, 0.8, 1]) for (const valve of [0.1, 0.5, 1]) {
    const { flow, head } = operatingPoint(speed, valve);
    close(pumpHead(flow, speed), head);
    close(pipeHead(flow, valve), head);
  }
  close(operatingPoint(1, 1).flow, 100);
});

test('speed follows the affinity laws', () => {
  // At half the flow and half the speed, a pump gives a quarter of the head.
  close(pumpHead(40, 0.5), pumpHead(80, 1) / 4);
});

test('both controls reach the same flow, and slowing the pump always takes less power', () => {
  for (let flow = 40; flow < 100; flow += 5) {
    const slowed = operatingPoint(speedFor(flow), 1);
    const throttled = operatingPoint(1, valveFor(flow));
    close(slowed.flow, flow);
    close(throttled.flow, flow);
    assert.ok(slowed.power < throttled.power, `${flow} m³/h`);
  }
});

test('power matches a calculation by hand and never becomes negative', () => {
  // 1000 kg/m³ × 9.81 m/s² × 100/3600 m³/s × 30 m ÷ 0.78 = 10.48 kW
  assert.equal(operatingPoint(1, 1).power.toFixed(2), '10.48');
  for (let speed = 60; speed <= 100; speed++) for (let valve = 10; valve <= 100; valve++) {
    const { power, flow } = operatingPoint(speed / 100, valve / 100);
    assert.ok(Number.isFinite(power) && power > 0 && flow > 0, `${speed}% ${valve}%`);
  }
});
