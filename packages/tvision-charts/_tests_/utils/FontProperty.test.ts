import { describe, expect, test } from 'vitest';
import {
  FontProperty,
  buildFontProperty,
} from "@tvision-charts/src/utils/FontProperty";

describe("FontProperty 测试", () => {
  test("测试 takeFontSize", () => {
    const result = buildFontProperty("italic large SimHei");
    const expectResult = {
      fontStyle: "italic",
      fontVariant: "",
      fontWeight: "",
      fontSize: "large",
      fontFamily: '"SimHei"',
    };
    expect(result).toEqual(expectResult);
  });

  test("测试 isPixel", () => {
    const result = buildFontProperty("italic 12px/1.5rem SimHei");
    const expectResult = {
      fontStyle: "italic",
      fontVariant: "",
      fontWeight: "",
      fontSize: "12px/1.5rem",
      fontFamily: '"SimHei"',
    };
    expect(result).toEqual(expectResult);
  });

  test("测试 takeFontVariant", () => {
    const result = buildFontProperty("italic small-caps 12px/1.5rem SimHei");
    const expectResult = {
      fontStyle: "italic",
      fontVariant: "small-caps",
      fontWeight: "",
      fontSize: "12px/1.5rem",
      fontFamily: '"SimHei"',
    };
    expect(result).toEqual(expectResult);
  });

  test("测试 isFontWeight 数字", () => {
    const result = buildFontProperty("italic 300 12px/1.5rem SimHei");
    const expectResult = {
      fontStyle: "italic",
      fontVariant: "",
      fontWeight: "300",
      fontSize: "12px/1.5rem",
      fontFamily: '"SimHei"',
    };
    expect(result).toEqual(expectResult);
  });

  test("测试 isFontWeight", () => {
    const result = buildFontProperty("italic bold 12px/1.5rem SimHei");
    const expectResult = {
      fontStyle: "italic",
      fontVariant: "",
      fontWeight: "bold",
      fontSize: "12px/1.5rem",
      fontFamily: '"SimHei"',
    };
    expect(result).toEqual(expectResult);
  });

  test("测试 new FontProperty", () => {
    new FontProperty();
  });

  test("测试 FontProperty.setMap", () => {
    const f = new FontProperty();
    f.setMap({
      fontSize: "15px",
      fontFamily: "SimHei",
      fontStyle: "italic",
      fontWeight: 900,
    });

    expect(f.fontSize).toEqual("15px");
    expect(f.fontFamily).toEqual("SimHei");
    expect(f.fontStyle).toEqual("italic");
    expect(f.fontWeight).toEqual(900);
  });

  test("测试 FontProperty.toString", () => {
    const f = new FontProperty();
    f.setMap({
      fontSize: "15px",
      fontFamily: "SimHei",
      fontStyle: "italic",
      fontWeight: 900,
    });

    f.setFontVariant("small-caps");

    const expectResult = "italic small-caps900 15px SimHei";
    expect(f.toString()).toEqual(expectResult);
  });

  test("测试 FontProperty.setFontSize 纯数字", () => {
    const f = new FontProperty();
    f.setFontSize("12");
    const expectResult = "12px";
    expect(f.fontSize).toEqual(expectResult);
  });

  test("测试 FontProperty.getFontSizeNum", () => {
    const f = new FontProperty();
    f.setFontSize("12px");
    const expectResult = 12;
    expect(f.getFontSizeNum()).toEqual(expectResult);
  });

  test("buildFontProperty 将 small-caps900 作为字体族名称保留", () => {
    const result = buildFontProperty("italic small-caps900 15px SimHei");
    const expectResult = {
      fontStyle: "italic",
      fontVariant: "",
      fontWeight: "",
      fontSize: "15px",
      fontFamily: '"small-caps900","SimHei"',
    };
    expect(result).toEqual(expectResult);
  });

  test("buildFontProperty 解析斜体、字号和单个字体族", () => {
    const result = buildFontProperty("italic 15px SimHei");
    const expectResult = {
      fontStyle: "italic",
      fontVariant: "",
      fontWeight: "",
      fontSize: "15px",
      fontFamily: '"SimHei"',
    };
    expect(result).toEqual(expectResult);
  });

  test("测试 handleDoubleQuot", () => {
    const result = buildFontProperty('italic 15px "SimHei"');
    const expectResult = {
      fontFamily: '"SimHei"',
      fontSize: "15px",
      fontStyle: "italic",
      fontVariant: "",
      fontWeight: "",
    };
    expect(result).toEqual(expectResult);
  });

  test("测试 removeThrowWorld", () => {
    const result = buildFontProperty('italic normal 15px "SimHei"');
    const expectResult = {
      fontFamily: '"SimHei"',
      fontSize: "15px",
      fontStyle: "italic",
      fontVariant: "",
      fontWeight: "",
    };
    expect(result).toEqual(expectResult);
  });
});
