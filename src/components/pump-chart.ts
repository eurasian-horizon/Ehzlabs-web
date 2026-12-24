// Geometry of the pump chart, shared by the built page and the script.
import { pipeHead, pumpHead } from '../lib/pump.ts';

export const chart = { width: 640, height: 360, maxFlow: 120, maxHead: 45, heads: [0, 10, 20, 30, 40], flows: [0, 20, 40, 60, 80, 100, 120] };
const plot = { left: 40, right: 624, top: 32, bottom: 290 };

export const x = (flow: number): number => plot.left + (flow / chart.maxFlow) * (plot.right - plot.left);
export const y = (head: number): number => plot.bottom - (head / chart.maxHead) * (plot.bottom - plot.top);
export const flowAt = (across: number): number =>
  Math.min(1, Math.max(0, (across * chart.width - plot.left) / (plot.right - plot.left))) * chart.maxFlow;
export const probePath = (flow: number): string => `M${x(flow).toFixed(1)} ${plot.top}V${plot.bottom}`;

type Line = [flow: number, head: number][];
const steps = Array.from({ length: 61 }, (_, i) => i * 2);
const within = ([, head]: [number, number]) => head >= 0 && head <= chart.maxHead;
export const pumpLine = (speed: number): Line => steps.map((flow): [number, number] => [flow, pumpHead(flow, speed)]).filter(within);
export const pipeLine = (valve: number): Line => steps.map((flow): [number, number] => [flow, pipeHead(flow, valve)]).filter(within);
export const linePath = (line: Line): string => line.map(([flow, head], i) => `${i ? 'L' : 'M'}${x(flow).toFixed(1)} ${y(head).toFixed(1)}`).join('');
