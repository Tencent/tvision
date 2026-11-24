import { convertToNum } from './commonUtil';

export function getDomLeftTopInPage(dom: HTMLElement) {
  const rect = dom.getBoundingClientRect();
  const chartPositionX = rect.left
    + (convertToNum(document.documentElement.scrollLeft, 0) || convertToNum(window.pageXOffset, 0));
  const chartPositionY = rect.top
    + (convertToNum(document.documentElement.scrollTop, 0) || convertToNum(window.pageYOffset, 0));

  return {
    left: chartPositionX,
    top: chartPositionY,
  };
}
