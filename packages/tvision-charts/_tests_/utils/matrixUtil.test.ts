import { describe, expect, test } from 'vitest';
import {
  Matrix,
  createAxisMatrix,
  createWorldMatrix,
  createWorldMatrixMap,
  getIndexFromPos,
  getInverseMatrix,
  getRotate,
  getScaleMatrix,
  getTranslateMatrix,
  matrixCompare,
  matrixMultiply,
  matrixScale,
  matrixTranspose,
  pointMultiplyMatrix,
} from "@tvision-charts/src/utils/matrixUtil";

describe("matrixUtil 测试", () => {
  test("测试 Matrix.clone", () => {
    const srcMatrix = new Matrix([
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ]);
    const result = srcMatrix.clone();
    const expectResult = new Matrix([
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ]);
    expect(result).toEqual(expectResult);
  });

  test("测试 createAxisMatrix (yMirror === false && source.width === 0 && target.height === 0)", () => {
    const source = {
      x: 10,
      y: 20,
      width: 0,
      height: 200,
    };
    const target = {
      x: 10,
      y: 10,
      width: 100,
      height: 0,
    };
    const axisZero = {
      x: 10,
      y: 20,
    };
    const result = createAxisMatrix(source, target, axisZero);
    const expectResult = new Matrix([
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ]);
    expect(result).toEqual(expectResult);
  });

  test("测试 createAxisMatrix (yMirror === true && checkPoint(axisZero) === false)", () => {
    const source = {
      x: 10,
      y: 20,
      width: 100,
      height: 200,
    };
    const target = {
      x: 10,
      y: 10,
      width: 100,
      height: 100,
    };
    const axisZero = {
      x: 10,
      y: null,
    };
    const result = createAxisMatrix(source, target, axisZero, true);
    const expectResult = new Matrix([
      [1, 0, 0],
      [0, -0.5, 0],
      [50, 70, 1],
    ]);
    expect(result).toEqual(expectResult);
  });

  test("测试 createWorldMatrix", () => {
    const source = {
      x: 10,
      y: 10,
      width: 100,
      height: 200,
    };
    const target = {
      x: 20,
      y: 40,
      width: 200,
      height: 400,
    };
    const result = createWorldMatrix(source, target, true);
    const expectResult = new Matrix([
      [2, 0, 0],
      [0, -2, 0],
      [0, 60, 1],
    ]);
    expect(result).toEqual(expectResult);
  });

  test("测试 createWorldMatrix (xyChange === true && xMirror === true && source.height === 0 && target.width === 0)", () => {
    const source = {
      x: 20,
      y: 20,
      width: 200,
      height: 0,
    };
    const target = {
      x: 10,
      y: 10,
      width: 0,
      height: 100,
    };
    const result = createWorldMatrix(source, target, true, true, true);
    const expectResult = new Matrix([
      [-6.123233995736766e-17, 1, 0],
      [1, 6.123233995736766e-17, 0],
      [-9.999999999999986, -210, 1],
    ]);
    expect(result).toEqual(expectResult);
  });

  test("测试 createWorldMatrixMap", () => {
    const source = {
      x: 10,
      y: 10,
      width: 100,
      height: 200,
    };
    const target = {
      x: 20,
      y: 40,
      width: 200,
      height: 400,
    };
    const result = createWorldMatrixMap(source, target);
    const expectResult = new Matrix([
      [2, 0, 0],
      [0, -2, 0],
      [0, 460, 1],
    ]);
    expect(result).toEqual(expectResult);
  });

  test("测试 createWorldMatrixMap (width === 0 && height === 0)", () => {
    const source = {
      x: 10,
      y: 10,
      width: 0,
      height: 200,
    };
    const target = {
      x: 20,
      y: 40,
      width: 200,
      height: 0,
    };
    const result = createWorldMatrixMap(source, target);
    const expectResult = new Matrix([
      [1, 0, 0],
      [0, -1, 0],
      [110, 150, 1],
    ]);
    expect(result).toEqual(expectResult);
  });

  test("测试 getIndexFromPos", () => {
    const matrix = new Matrix([
      [1, 0, -2],
      [-3, 1, 4],
      [2, -3, 4],
    ]);
    const result = getIndexFromPos(1, 2, matrix);
    const expectResult = 32;
    expect(result).toEqual(expectResult);
  });

  test("测试 getInverseMatrix", () => {
    const matrix = new Matrix([
      [1, 0, -2],
      [-3, 1, 4],
      [2, -3, 4],
    ]);
    const result = getInverseMatrix(matrix);
    const expectResult = new Matrix([
      [8, 3, 1],
      [10, 4, 1],
      [3.5, 1.5, 0.5],
    ]);
    expect(result).toEqual(expectResult);
  });

  test("测试 getInverseMatrix (当逆矩阵不存在时)", () => {
    const matrix = new Matrix([
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ]);
    const result = getInverseMatrix(matrix);
    const expectResult = new Matrix([
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ]);
    expect(result).toEqual(expectResult);
  });

  test("测试 getRotate", () => {
    const angle = Math.PI;
    const sina = Math.sin(angle);
    const cosa = Math.cos(angle);
    const result = getRotate(angle);
    const expectResult = new Matrix([
      [cosa, sina, 0],
      [-sina, cosa, 0],
      [0, 0, 1],
    ]);
    expect(result).toEqual(expectResult);
  });

  test("测试 getScaleMatrix", () => {
    const result = getScaleMatrix(2, 3);
    const expectResult = new Matrix([
      [2, 0, 0],
      [0, 3, 0],
      [0, 0, 1],
    ]);
    expect(result).toEqual(expectResult);
  });

  test("测试 getTranslateMatrix", () => {
    const result = getTranslateMatrix(2, 3);
    const expectResult = new Matrix([
      [1, 0, 0],
      [0, 1, 0],
      [2, 3, 1],
    ]);
    expect(result).toEqual(expectResult);
  });

  test("测试 matrixCompare (m1 === m2)", () => {
    const matrix_1 = new Matrix([
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ]);
    const matrix_2 = matrix_1;
    const result = matrixCompare(matrix_1, matrix_2);
    const expectResult = true;
    expect(result).toEqual(expectResult);
  });

  test("测试 matrixCompare (m1 === undefined && m2 === null)", () => {
    const matrix_1 = undefined;
    const matrix_2 = null;
    const result = matrixCompare(matrix_1, matrix_2);
    const expectResult = true;
    expect(result).toEqual(expectResult);
  });

  test("测试 matrixCompare (m1 !== null && m2 !== null && m1.data.length === m2.data.length && m1.data[0].length !== m2.data[0].length)", () => {
    const matrix_1 = new Matrix();
    matrix_1.data = [
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ];
    const matrix_2 = new Matrix();
    matrix_2.data = [
      [1, 2, 3, 0],
      [4, 5, 6, 0],
      [7, 8, 9, 0],
    ];
    const result = matrixCompare(matrix_1, matrix_2);
    const expectResult = false;
    expect(result).toEqual(expectResult);
  });

  test("测试 matrixCompare (m1 !== null && m2 !== null && m1.data.length === m2.data.length && m1 === m2)", () => {
    const matrix_1 = new Matrix([
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ]);
    const matrix_2 = new Matrix([
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ]);
    const result = matrixCompare(matrix_1, matrix_2);
    const expectResult = true;
    expect(result).toEqual(expectResult);
  });

  test("测试 matrixCompare (m1 !== null && m2 !== null && m1.data.length === m2.data.length && m1 !== m2)", () => {
    const matrix_1 = new Matrix([
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ]);
    const matrix_2 = new Matrix([
      [1, 2, 3],
      [4, 0, 6],
      [7, 8, 9],
    ]);
    const result = matrixCompare(matrix_1, matrix_2);
    const expectResult = false;
    expect(result).toEqual(expectResult);
  });

  test("测试 matrixCompare (m1.data.length !== m2.data.length)", () => {
    const matrix_1 = new Matrix([
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ]);
    const matrix_2 = new Matrix();
    matrix_2.data = [
      [1, 2, 3, 4],
      [5, 6, 7, 8],
      [9, 10, 11, 12],
      [13, 14, 15, 16],
    ];
    const result = matrixCompare(matrix_1, matrix_2);
    const expectResult = false;
    expect(result).toEqual(expectResult);
  });

  test("测试 matrixCompare (m1 !== null && m2 === null)", () => {
    const matrix_1 = new Matrix([
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ]);
    const matrix_2 = null;
    const result = matrixCompare(matrix_1, matrix_2);
    const expectResult = false;
    expect(result).toEqual(expectResult);
  });

  test("测试 matrixCompare (m1 === null && m2 !== null)", () => {
    const matrix_1 = null;
    const matrix_2 = new Matrix([
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ]);
    const result = matrixCompare(matrix_1, matrix_2);
    const expectResult = false;
    expect(result).toEqual(expectResult);
  });

  test("测试 matrixMultiply", () => {
    const matrix_1 = new Matrix([
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ]);
    const matrix_2 = new Matrix([
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ]);
    const matrix_3 = new Matrix([
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ]);
    const result = matrixMultiply(matrix_1, matrix_2, matrix_3);
    const expectResult = new Matrix([
      [468, 576, 684],
      [1062, 1305, 1548],
      [1656, 2034, 2412],
    ]);
    expect(result).toEqual(expectResult);
  });

  test("测试 matrixScale", () => {
    const result = matrixScale(
      new Matrix([
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ]),
      2
    );
    const expectResult = new Matrix([
      [2, 4, 6],
      [8, 10, 12],
      [14, 16, 18],
    ]);
    expect(result).toEqual(expectResult);
  });

  test("测试 matrixTranspose", () => {
    const matrix = new Matrix([
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ]);
    const result = matrixTranspose(matrix);
    const expectResult = new Matrix([
      [1, 4, 7],
      [2, 5, 8],
      [3, 6, 9],
    ]);
    expect(result).toEqual(expectResult);
  });

  test("测试 pointMultiplyMatrix", () => {
    const matrix = new Matrix();
    matrix.data = [
      [1, 2],
      [3, 4],
      [5, 6],
    ];
    const result = pointMultiplyMatrix({ x: 2, y: 3 }, matrix);
    const expectResult = {
      x: 16,
      y: 22,
    };
    expect(result).toEqual(expectResult);
  });
});
