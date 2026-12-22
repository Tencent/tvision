// @vitest-environment jsdom
import { describe, expect, test } from 'vitest';
import Animation from "../../src/animation/animation";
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


  test("test Animation hasFinish ", () => {
    const animation = new Animation(millisecond, () => {});
    animation.run();
    animation.cancel();
    expect(animation.hasFinish()).toEqual(true);
  });

  test("test Animation hasFinish ", () => {
    const animation = new Animation(millisecond, () => {});
    animation.run();
    animation.done();
    expect(animation.hasFinish()).toEqual(true);
  });
});
