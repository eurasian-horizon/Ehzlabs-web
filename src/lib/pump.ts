// A textbook centrifugal pump on one pipe. Flow in m³/h, head in metres, power
// in kW. Speed and valve run from 0 to 1. The figures describe no real machine.
const shutOffHead = 40;
const pumpSlope = 0.001;
const lift = 10;
const pipe = 0.002;
const valveLoss = 0.0005;
const bestFlow = 100;
const bestEfficiency = 0.78;

/** Pressure the pump gives. The affinity laws scale it with the square of the speed. */
export const pumpHead = (flow: number, speed: number): number => shutOffHead * speed ** 2 - pumpSlope * flow ** 2;

/** Pressure the pipework needs: a fixed lift, plus friction that grows as the valve closes. */
export const pipeHead = (flow: number, valve: number): number =>
  lift + (pipe + valveLoss * (1 / valve ** 2 - 1)) * flow ** 2;

const power = (flow: number, head: number, speed: number): number => {
  const efficiency = bestEfficiency * (1 - 0.9 * (flow / speed / bestFlow - 1) ** 2);
  return (1000 * 9.81 * (flow / 3600) * head) / efficiency / 1000;
};

export interface Point {
  flow: number;
  head: number;
  power: number;
}

/** The pump settles where the pressure it gives meets the pressure the pipework needs. */
export function operatingPoint(speed: number, valve: number): Point {
  const flow = Math.sqrt((shutOffHead * speed ** 2 - lift) / (pumpSlope + pipe + valveLoss * (1 / valve ** 2 - 1)));
  const head = pumpHead(flow, speed);
  return { flow, head, power: power(flow, head, speed) };
}

/** Speed that gives this flow with the valve fully open. */
export const speedFor = (flow: number): number => Math.sqrt((pipeHead(flow, 1) + pumpSlope * flow ** 2) / shutOffHead);

/** Valve opening that gives this flow at full speed. */
export const valveFor = (flow: number): number =>
  1 / Math.sqrt(1 + ((pumpHead(flow, 1) - lift) / flow ** 2 - pipe) / valveLoss);
