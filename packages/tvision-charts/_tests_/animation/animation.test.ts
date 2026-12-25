// @vitest-environment jsdom
import { describe, expect, test } from 'vitest';
import Animation from "@tvision-charts/src/animation/animation";
const millisecond = 100;

describe("EventHandler", () => {
  test("constructor", () => {
    const animation = new Animation(millisecond, () => {});
    animation.run();
  });

  test("test Animation run", () => {
    const animation = new Animation(millisecond, () => {});
    animation.run();
    expect(animation.hasRun()).toEqual(true);
  });

  test("test Animation hasDone", () => {
    const animation = new Animation(millisecond, () => {});
    animation.run();
    animation.done();
    expect(animation.hasDone()).toEqual(true);
  });


  test("hasFinish returns true after cancel()", () => {
    const animation = new Animation(millisecond, () => {});
    animation.run();
    animation.cancel();
    expect(animation.hasFinish()).toEqual(true);
  });

  test("hasFinish returns true after done()", () => {
    const animation = new Animation(millisecond, () => {});
    animation.run();
    animation.done();
    expect(animation.hasFinish()).toEqual(true);
  });
});
