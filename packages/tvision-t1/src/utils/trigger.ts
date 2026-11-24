// 兼容webkit和moz
const browserVendors = ['webkit', 'moz'];
let requestAnimationFrame = window.requestAnimationFrame;
let cancelAnimationFrame = window.cancelAnimationFrame;
const length = browserVendors.length;
for (let x = 0; x < length && !requestAnimationFrame; ++x) {
  // 处理兼容
  requestAnimationFrame = window[`${browserVendors[x]}RequestAnimationFrame`];
  cancelAnimationFrame =    window[`${browserVendors[x]}CancelAnimationFrame`] || window[`${browserVendors[x]}CancelRequestAnimationFrame`];
}

let iLastTime = 0;
// 开启定时器
function customRequestAnimationFrame(callback) {
  // 降级为settimeout
  const iCurrTime = new Date().getTime();
  const iTimeToCall = Math.max(0, 16.7 - (iCurrTime - iLastTime));
  const id = window.setTimeout(() => {
    callback(iCurrTime + iTimeToCall);
  }, iTimeToCall);
  iLastTime = iCurrTime + iTimeToCall;
  return id;
}
// 关闭定时器
function customCancelAnimationFrame(id) {
  clearTimeout(id);
}

export const requestFrame =  typeof requestAnimationFrame === 'function' ? requestAnimationFrame : customRequestAnimationFrame;

export const cancelFrame =  typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame : customCancelAnimationFrame;
