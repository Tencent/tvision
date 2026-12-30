import { vi } from 'vitest';
import Chart from '@tvision-charts/src/chart';

export function createCanvasContext() {
  const gradient = { addColorStop: vi.fn() };
  return {
    arc: vi.fn(),
    arcTo: vi.fn(),
    beginPath: vi.fn(),
    bezierCurveTo: vi.fn(),
    clearRect: vi.fn(),
    clip: vi.fn(),
    closePath: vi.fn(),
    createLinearGradient: vi.fn(() => gradient),
    drawImage: vi.fn(),
    fill: vi.fn(),
    fillRect: vi.fn(),
    fillText: vi.fn(),
    lineTo: vi.fn(),
    measureText: vi.fn((text: string) => ({ width: String(text).length * 7 })),
    moveTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    rect: vi.fn(),
    restore: vi.fn(),
    rotate: vi.fn(),
    save: vi.fn(),
    scale: vi.fn(),
    setLineDash: vi.fn(),
    setTransform: vi.fn(),
    stroke: vi.fn(),
    strokeRect: vi.fn(),
    strokeText: vi.fn(),
    transform: vi.fn(),
    translate: vi.fn(),
  };
}

export function createChartHarness(type: string) {
  const container = document.createElement('div');
  Object.defineProperties(container, {
    clientWidth: { value: 640 },
    clientHeight: { value: 400 },
  });
  const context = createCanvasContext();
  const getContext = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation((kind) => (
    kind === '2d' ? context as unknown as CanvasRenderingContext2D : null
  ));

  document.body.appendChild(container);
  let chart: Chart | undefined;
  try {
    chart = new Chart(type, container);
    return { chart, container, context, dispose };
  } catch (error) {
    dispose();
    throw error;
  }

  function dispose() {
    try {
      chart?.destroy();
    } finally {
      container.remove();
      getContext.mockRestore();
    }
  }
}

export function flushChartZoom(chart: Chart) {
  // The axis update enqueues the pipeline transform for the next batch.
  chart.eventHandler.batchRun();
  chart.eventHandler.batchRun();
}


export function mockChartTextHeight() {
  const getComputedStyle = window.getComputedStyle.bind(window);
  return vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => {
    const style = getComputedStyle(element, pseudo);
    if (element instanceof HTMLElement && element.innerText === 'Y') {
      Object.defineProperty(style, 'height', { value: '14px' });
    }
    return style;
  });
}


// jsdom returns an empty height for the off-screen font probe. Keep this
// result while skipping computed-style resolution for that element only.
export function stubUnmeasuredFontHeight() {
  const getComputedStyle = window.getComputedStyle;
  // Keep this wrapper separate from mocks that opt into measurable text.
  window.getComputedStyle = (element, pseudo) => {
    const parent = element.parentElement;
    if (!pseudo && element instanceof HTMLElement && element.innerText === 'Y'
      && parent?.parentElement === document.body
      && parent.style.overflow === 'hidden' && parent.style.width === '0px' && parent.style.height === '0px') {
      return { height: '' } as CSSStyleDeclaration;
    }
    return getComputedStyle.call(window, element, pseudo);
  };
  return () => { window.getComputedStyle = getComputedStyle; };
}
