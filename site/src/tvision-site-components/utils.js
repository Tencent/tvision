/* eslint-disable prefer-rest-params */
/**
 * @function debounce 防抖
 * @param func, delay
 */
export function debounce(func, delay = 300) {
  let timer;
  return function (...args) {
    func.apply(this, arguments);
    clearTimeout(timer);
    timer = setTimeout(() => func.apply(this, args), delay);
  };
}

/**
 * @function throttle 节流
 * @param func, delay
 */
export function throttle(func, delay = 300) {
  let last = 0;
  return () => {
    const curr = +new Date();
    if (curr - last > delay) {
      func.apply(this, arguments);
      last = curr;
    }
  };
}

// render shadow dom into light dom
export function patchShadowDomIntoDom(host) {
  if (!host) return;
  // 将shadow dom patch 到组件中方便搜索, 前提是组件不能有 default slot
  function patchNode() {
    requestAnimationFrame(() => {
      if (!host || !host.shadowRoot || host.patchDom) return;
      const slotElement = document.createElement("div");
      slotElement.setAttribute("slot", "__render_content__");
      slotElement.innerHTML = host.shadowRoot.innerHTML;
      host.appendChild(slotElement);
    });
  }

  window.addEventListener("load", patchNode);

  return () => window.removeEventListener("load", patchNode);
}

// 手机定位特殊处理
export const mobileBodyStyle = {
  get: (host, lastValue) => lastValue || {},
  set: (host, value) => value,
  connect: (host, key) => {
    // 响应手机定位
    const handleResize = () => {
      const mobileBodyStyle = {};
      if (host.platform === "mobile") {
        const isComponentPage = /\/components\//.test(location.pathname);
        const isMobileResponse = window.innerWidth < 960;
        if (isMobileResponse) {
          mobileBodyStyle.paddingRight = "0px";
        } else {
          mobileBodyStyle.paddingRight = isComponentPage ? "400px" : "";
        }
      }
      host.mobileBodyStyle = mobileBodyStyle;
    };

    handleResize();

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  },
};

// 监听暗黑模式
export function watchHtmlMode(callback = () => {}) {
  const targetNode = document.documentElement;
  const config = { attributes: true };

  const observerCallback = (mutationsList) => {
    for (const mutation of mutationsList) {
      if (mutation.attributeName === "theme-mode") {
        const themeMode = mutation.target.getAttribute("theme-mode") || 'light';
        if (themeMode) callback(themeMode);
      }
    }
  };

  const observer = new MutationObserver(observerCallback);
  observer.observe(targetNode, config);

  return observer;
}

// 内部部署域名后缀（内部站点保留品牌首页，外部站点根路径直接进入图表库）。
// 除默认后缀外，可通过 VITE_INTERNAL_HOSTS 追加额外域名（逗号分隔）。
const INTERNAL_HOST_SUFFIXES = [
  'woa.com',
  ...String(import.meta.env?.VITE_INTERNAL_HOSTS || '')
    .split(',')
    .map((host) => host.trim().toLowerCase())
    .filter(Boolean),
];

/**
 * 判断当前是否内部部署环境。
 */
export function isInternalHost(hostname = location.hostname) {
  const host = String(hostname).toLowerCase();
  return INTERNAL_HOST_SUFFIXES.some((suffix) => host === suffix || host.endsWith(`.${suffix}`));
}
