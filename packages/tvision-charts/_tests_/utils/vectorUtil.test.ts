import { describe, expect, test } from 'vitest';
import {
  distance,
  vectorSub,
  vectorAdd,
  scale,
  vector,
  vectorNormalize,
  vectorDot,
  vectorCross,
  getVectorAngle,
  getVectorRealAngle,
  getVectorMod,
  getPerpendicularVector,
  getPerpendicularLine,
} from "@tvision-charts/src/utils/vectorUtil";

describe("vectorUtil - test", () => {
  test("distance", () => {
    expect(distance({ x: 1, y: 2 }, { x: 2, y: 2 })).toEqual(1);
    expect(distance({ x: 2, y: 1 }, { x: 2, y: 2 })).toEqual(1);
  });
  test("vectorSub", () => {
    expect(vectorSub({ x: 3, y: 3 }, { x: 1, y: 1 })).toEqual({ x: 2, y: 2 });
  });
  test("vectorAdd", () => {
    expect(vectorAdd({ x: 3, y: 3 }, { x: 1, y: 1 })).toEqual({ x: 4, y: 4 });
  });
  test("scale", () => {
    expect(scale({ x: 100, y: 100 }, 0.9)).toEqual({ x: 90, y: 90 });
  });
  test("vector", () => {
    expect(vector({ x: 1, y: 1 }, { x: 2, y: 2 })).toEqual({ x: 1, y: 1 });
  });
  test("vectorNormalize", () => {
    expect(vectorNormalize({ x: 0, y: 0 })).toEqual(undefined);
    expect(vectorNormalize({ x: 0, y: 1 })).toEqual({ x: 0, y: 1 });
  });
  test("vectorDot", () => {
    expect(vectorDot({ x: 1, y: 1 }, { x: 2, y: 2 })).toEqual(4);
  });
  test("vectorCross", () => {
    expect(vectorCross({ x: 1, y: 1 }, { x: 2, y: 2 })).toEqual(0);
    expect(vectorCross({ x: 1, y: 1 }, { x: 3, y: 2 })).toEqual(-1);
    expect(vectorCross({ x: 3, y: 2 }, { x: 1, y: 1 })).toEqual(1);
  });
  test("getVectorAngle", () => {
    expect(getVectorAngle({ x: 0, y: 2 }, { x: 2, y: 0 })).toBeLessThan(1.58);
    expect(getVectorAngle({ x: 0, y: 2 }, { x: 2, y: 0 }) > 1.57).toBeTruthy();
  });
  test("getVectorRealAngle", () => {
    expect(getVectorRealAngle({ x: 0, y: 2 }, { x: 2, y: 0 })).toBeLessThan(
      1.58
    );
    expect(
      getVectorRealAngle({ x: 0, y: 2 }, { x: 2, y: 0 }) > 1.57
    ).toBeTruthy();
    expect(getVectorRealAngle({ x: 1, y: 1 }, { x: 2, y: 2 })).toEqual(
      getVectorAngle({ x: 1, y: 1 }, { x: 2, y: 2 })
    );

    expect(getVectorRealAngle({ x: 3, y: 2 }, { x: 1, y: 1 })).toEqual(
      Math.PI * 2 - getVectorAngle({ x: 3, y: 2 }, { x: 1, y: 1 })
    );
  });
  test("getVectorMod", () => {
    expect(getVectorMod({ x: 1, y: 1 })).toEqual(Math.sqrt(2));
  });

  test("getPerpendicularVector", () => {
    expect(getPerpendicularVector({ x: null, y: null })).toBeUndefined();
    expect(getPerpendicularVector({ x: null, y: 1 })).toBeUndefined();
    expect(getPerpendicularVector({ x: 1, y: null })).toBeUndefined();
    expect(
      getPerpendicularVector({ x: undefined, y: undefined })
    ).toBeUndefined();
    expect(getPerpendicularVector({ x: undefined, y: 1 })).toBeUndefined();
    expect(getPerpendicularVector({ x: 1, y: undefined })).toBeUndefined();
    expect(getPerpendicularVector({ x: 0, y: 0 })).toBeUndefined();
    expect(getPerpendicularVector({ x: 0, y: 1 })).toEqual({ x: 1, y: 0 });
    expect(getPerpendicularVector({ x: 0, y: 99 })).toEqual({ x: 1, y: 0 });
    expect(getPerpendicularVector({ x: 1, y: 0 })).toEqual({ x: 0, y: 1 });
    expect(getPerpendicularVector({ x: 99, y: 0 })).toEqual({ x: 0, y: 1 });
    expect(getPerpendicularVector({ x: 2, y: 1 })).toEqual(
      vectorNormalize({ x: 1, y: -2 / 1 })
    );
  });

  test("getPerpendicularLine", () => {
    expect(
      getPerpendicularLine({ x: 1, y: 1 }, { x: null, y: null }, 10)
    ).toBeUndefined();
    expect(
      getPerpendicularLine({ x: 1, y: 1 }, { x: null, y: 1 }, 10)
    ).toBeUndefined();
    expect(
      getPerpendicularLine({ x: 1, y: 1 }, { x: 1, y: null }, 10)
    ).toBeUndefined();
    expect(
      getPerpendicularLine({ x: 1, y: 1 }, { x: undefined, y: undefined }, 10)
    ).toBeUndefined();
    expect(
      getPerpendicularLine({ x: 1, y: 1 }, { x: undefined, y: 1 }, 10)
    ).toBeUndefined();
    expect(
      getPerpendicularLine({ x: 1, y: 1 }, { x: 1, y: undefined }, 10)
    ).toBeUndefined();
    expect(
      getPerpendicularLine({ x: 0, y: 0 }, { x: 1, y: undefined }, 10)
    ).toBeUndefined();
    expect(getPerpendicularLine({ x: 1, y: 0 }, { x: 1, y: 1 }, 10)).toEqual({
      end: { x: 1, y: 6 },
      start: { x: 1, y: -4 },
    });
  });
});
