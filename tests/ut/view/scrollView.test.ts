import ScrollView from "../../../packages/tvision-charts/src/view/scrollView";

function createContext() {
  return {
    arc: jest.fn((_x: number, _y: number, radius: number) => {
      if (radius < 0) throw new DOMException("Negative arc radius", "IndexSizeError");
    }),
    beginPath: jest.fn(),
    clip: jest.fn(),
    closePath: jest.fn(),
    fill: jest.fn(),
    lineTo: jest.fn(),
    moveTo: jest.fn(),
    restore: jest.fn(),
    save: jest.fn(),
    stroke: jest.fn(),
  };
}

test.each([false, true])("skips collapsed scrollbar tracks and draws after resizing (custom style: %s)", (customStyle) => {
  const view = new ScrollView();
  if (customStyle) view.setScrollbarStyle({ thumbColor: "#000" });
  const context = createContext();
  const canvas = context as unknown as CanvasRenderingContext2D;

  for (const size of [0, 10, view.barWidth]) {
    view.calculateLayout({ x: 0, y: 0, width: size, height: size });
    expect(() => view.draw(canvas)).not.toThrow();
    expect(context.arc).not.toHaveBeenCalled();
    expect(view.getHorizontalScrollSize().width).toBe(0);
    expect(view.getVerticalScrollSize().height).toBe(0);
  }

  view.calculateLayout({ x: 0, y: 0, width: 100, height: 100 });
  expect(() => view.draw(canvas)).not.toThrow();
  expect(context.arc).toHaveBeenCalled();
});
