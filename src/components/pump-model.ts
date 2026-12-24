import { operatingPoint, pipeHead, pumpHead, speedFor, valveFor } from '../lib/pump.ts';
import { flowAt, linePath, pipeLine, probePath, pumpLine, x, y } from './pump-chart.ts';

const targetFlow = 70;

/** Connects the controls of one pump model to its figures and chart. */
export function startPumpModel(model: HTMLElement): void {
  const { locale, texts } = JSON.parse(model.dataset['pump']!) as { locale: string; texts: Record<string, string> };
  const find = <T extends Element>(selector: string) => model.querySelector<T>(selector)!;
  const speed = find<HTMLInputElement>('#pump-speed');
  const valve = find<HTMLInputElement>('#pump-valve');
  const presets = [...model.querySelectorAll<HTMLButtonElement>('[data-preset]')];
  const svg = find<SVGSVGElement>('svg');
  const number = (value: number, digits = 1) =>
    new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
  const show = (name: string, text: string) => (find(`[data-out="${name}"]`).textContent = text);
  const say = (name: string, ...values: string[]) =>
    texts[name]!.replace(/\{(\d)\}/g, (_, i: string) => values[Number(i)]!);

  const draw = (speedNow = Number(speed.value) / 100, valveNow = Number(valve.value) / 100) => {
    const now = operatingPoint(speedNow, valveNow);
    for (const [name, slider] of [['speed', speed], ['valve', valve]] as const) {
      show(name, `${slider.value}%`);
      slider.setAttribute('aria-valuetext', `${slider.value}%`);
    }
    show('flow', number(now.flow, 0));
    show('head', number(now.head));
    show('power', number(now.power));
    // Compare with the other way to reach the same flow.
    show('verdict',
      valveNow < 0.995 ? say('waste', number(now.power), number(operatingPoint(speedFor(now.flow), 1).power))
      : speedNow < 0.995 ? say('saving', number(now.power), number(operatingPoint(1, valveFor(now.flow)).power))
      : say('full', number(now.power)));
    find('[data-line="pump"]').setAttribute('d', linePath(pumpLine(speedNow)));
    find('[data-line="pipe"]').setAttribute('d', linePath(pipeLine(valveNow)));
    const point = find('[data-point]');
    point.setAttribute('cx', String(x(now.flow)));
    point.setAttribute('cy', String(y(now.head)));
  };
  const press = (pressed?: HTMLButtonElement) => {
    for (const button of presets) if (button.dataset['preset'] !== 'reset') button.setAttribute('aria-pressed', String(button === pressed));
  };

  for (const button of presets) button.addEventListener('click', () => {
    const goal = button.dataset['preset'];
    const speedNow = goal === 'speed' ? speedFor(targetFlow) : 1;
    const valveNow = goal === 'valve' ? valveFor(targetFlow) : 1;
    speed.value = String(Math.round(speedNow * 100));
    valve.value = String(Math.round(valveNow * 100));
    press(button);
    // Exact settings, not the rounded sliders, so both ways give the same flow.
    draw(speedNow, valveNow);
  });
  for (const slider of [speed, valve]) slider.addEventListener('input', () => {
    press();
    draw();
  });

  const probe = find('[data-probe]');
  svg.addEventListener('pointermove', (event) => {
    const box = svg.getBoundingClientRect();
    const flow = Math.round(flowAt((event.clientX - box.left) / box.width));
    probe.setAttribute('d', probePath(flow));
    const heads = [pumpHead(flow, Number(speed.value) / 100), pipeHead(flow, Number(valve.value) / 100)];
    show('probe', say('probe', number(flow, 0), ...heads.map((head) => number(Math.max(0, head)))));
  });
  svg.addEventListener('pointerleave', () => {
    probe.setAttribute('d', '');
    show('probe', texts['probeHint']!);
  });
  press();
}
