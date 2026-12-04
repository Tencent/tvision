import TooltipControl from "../../../../packages/tvision-charts/src/component/tooltip/TooltipControl";

describe("TooltipControl", () => {
  class TooltipHandler {
    concert: (pipeline: any) => boolean;
    showTooltip: (pipeline: any) => void;
    hideTooltip?: (pipeline: any) => void;
    constructor() {
      this.concert = jest.fn().mockReturnValue(true);
      this.showTooltip = jest.fn();
      this.hideTooltip = jest.fn();
    }
  }

  test("concert", () => {
    const th = new TooltipHandler();

    TooltipControl.registerHandler("line", th);

    TooltipControl.concert("a", {});

    expect(th.showTooltip).toBeCalled();
  });

  test("hideTooltip", () => {
    const th = new TooltipHandler();

    TooltipControl.registerHandler("line", th);

    TooltipControl.cancelConcert("a", { handleTooltip: () => {} });

    expect(th.hideTooltip).toBeCalled();
  });
});
