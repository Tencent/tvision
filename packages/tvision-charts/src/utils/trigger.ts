// 兼容webkit和moz
const browserVendors = ['webkit', 'moz'];
// 非浏览器环境（Node/SSR）下允许导入模块，此时降级为 setTimeout 实现
const hasWindow = typeof window !== 'undefined';
let requestAnimationFrame = hasWindow ? window.requestAnimationFrame : undefined;
let cancelAnimationFrame = hasWindow ? window.cancelAnimationFrame : undefined;
const length = browserVendors.length;
for (let x = 0; x < length && hasWindow && !requestAnimationFrame; ++x) {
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
  // 浏览器返回 number，Node 环境返回 Timeout 对象；两者都可交给 clearTimeout
  const id: any = setTimeout(() => {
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
