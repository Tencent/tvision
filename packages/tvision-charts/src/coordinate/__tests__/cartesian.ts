import { Coordinate } from "../coordinate";
import HorizontalValueAxis from "../horizontalValueAxis";
import HorizontalCategoryAxis from "../horizontalCategoryAxis";
import VerticalValueAxis from "../verticalValueAxis";
import VerticalCategoryAxis from "../verticalCategoryAxis";

// 绘图区 x: 100～600，y: 0～300。默认每单位对应横向 5px 或纵向 3px。
export function cartesian(horizontal: boolean, category = {}, min = 0, opposite = false) {
  const x = horizontal ? new HorizontalValueAxis() : new HorizontalCategoryAxis();
  const y = horizontal ? new VerticalCategoryAxis() : new VerticalValueAxis();
  const origin = { x: 100, y: 300 };
  const left = horizontal && opposite ? 600 : 100;
  const bottom = !horizontal && opposite ? 0 : 300;
  x.setStart({ x: 100, y: bottom });
  x.setEnd({ x: 600, y: bottom });
  y.setStart({ x: left, y: 300 });
  y.setEnd({ x: left, y: 0 });
  x.setAxisLength(500);
  y.setAxisLength(300);
  x.setOrigin(origin);
  y.setOrigin(origin);
  const [categories, values] = horizontal ? [y, x] : [x, y];
  categories.setAxisParam({ type: "category", data: ["a", "b", "c"], ...category });
  values.setAxisParam({ type: "value", axisLine: { show: false } });
  values.setScaleInfo({ minSupport: min, maxSupport: 100 } as any);
  if (!horizontal) {
    x.setMatrixPaddings({ paddingLeft: 500 / 6, paddingRight: 500 / 6, paddingTop: 0, paddingBottom: 0 });
  }
  const coordinate = new Coordinate();
  coordinate.setHorizontalAxisArray([x]);
  coordinate.setVerticalAxisArray([y]);
  coordinate.setOrigin(100, 300);
  return { coordinate, categories, values };
}

// 只记录实际填充和描边的几何形状，不依赖 Canvas 方法的调用顺序。
export function drawing() {
  type Point = [number, number];
  type Path = { points: Point[]; width: number; color: string };
  const clips: Point[][] = [];
  const fills: Path[] = [];
  const strokes: Path[] = [];
  let points: Point[] = [];
  const ctx = {
    canvas: { width: 650, height: 320 },
    lineWidth: 1, strokeStyle: "",
    save() {}, restore() {}, arc() {},
    rect(x: number, y: number, w: number, h: number) { points = [[x, y], [x + w, y + h]]; },
    clip() { clips.push(points); },
    createLinearGradient() { return { addColorStop() {} }; },
    beginPath() { points = []; },
    moveTo(x: number, y: number) { points.push([x, y]); },
    lineTo(x: number, y: number) { points.push([x, y]); },
    closePath() {},
    fill() { fills.push({ points, width: 0, color: "" }); },
    stroke() { strokes.push({ points, width: this.lineWidth, color: this.strokeStyle }); },
  };
  return { ctx, fills, strokes, clips };
}
