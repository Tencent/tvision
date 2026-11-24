import { html, define } from "hybrids";
import headerData from "@/tvision-site-components/config/header.js";
import style from "./style.less?inline";
import portalStyle from "./portal.less?inline";
import githubIcon from "@/tvision-site-components/images/github.svg?raw";
import fakeArrowIcon from "@/tvision-site-components/images/fake-arrow.svg?raw";
import closeIcon from "@/tvision-site-components/images/close.svg?raw";

const headerConfig = headerData;
const { baseComponentTools, baseComponentsLinks, baseComponentPrefix } = headerConfig;
const headerList = headerConfig.headerList.map((item) => (
  item.name === "图表组件" ? { ...item, type: "main" } : item
));

export function handleLinkClick(host, e, item) {
  e.preventDefault();
  if (!item.status) return;
  location.href = item.path;
}

export function renderTag(status) {
  if (status === -1) return html`<span class="legacy-tag">旧版官网</span>`;
  if (status === 0) return html`<span class="disable-tag">建设中</span>`;
  if (status === 1) return html`<span class="stable-tag">Stable</span>`;
  if (status === 2) return html`<span class="alpha-tag">Alpha</span>`;
  if (status === 3) return html`<span class="beta-tag">Beta</span>`;
  if (status === 4) return html`<span class="rc-tag">Rc</span>`;
}

function isActive(path) {
  if (path === "/tchart/docs/option/title") return location.pathname.startsWith("/tchart/docs/");
  if (/^https?:/.test(path)) return location.href.includes(path);
  return location.pathname.includes(path);
}

// 渲染公告
function renderNotice(host) {
  if (
    location.host !== "tdesign.tencent.com" &&
    !localStorage.getItem("TDesign_notice")
  )
    return html``;
  const { notice } = host;

  let currentSite = location.pathname.split("/")[1] || "site";
  if (["design", "source", "about"].includes(currentSite)) currentSite = "site";

  let noticeOption = notice[currentSite];
  // 无当前站点公告时，使用全站公告
  if (!noticeOption?.title) noticeOption = notice['all'];
  if (!noticeOption?.title) return html``;

  // 已关闭公告不再提醒
  if (localStorage.getItem("TDesign_notice_closed") === noticeOption?.title) return html``;

  const changeAsideElTop = (top = '96px') => {
    // 左侧栏适配
    const asideEl = document.querySelector('td-doc-aside');
    if (asideEl) {
      asideEl.style.setProperty('--aside-top', top);
      asideEl.shadowRoot.querySelector('.TDesign-doc-aside').style.top = top;
    }
  }

  const closeNotice = () => {
    if (!host.shadowRoot) return;
    host.shadowRoot.querySelector(".TDesign-header-notice").style.display = "none";
    changeAsideElTop('64px');
    localStorage.setItem("TDesign_notice_closed", noticeOption?.title);
  };

  const handleNoticeAction = () => {
    if (!noticeOption?.actionUrl) return;
    location.href = noticeOption.actionUrl;
  };

  changeAsideElTop();

  return html`
    <div class="TDesign-header-notice ${noticeOption.type}">
      <div
        class="TDesign-header-notice__content"
        onclick="${handleNoticeAction}"
      >
        ${noticeOption.title}
      </div>
      ${noticeOption.closeable &&
      html`<i
        class="TDesign-header-notice__close"
        innerHTML="${closeIcon}"
        onclick="${closeNotice}"
      ></i>`}
    </div>
  `;
}

export function resolveComponentLink(item, link) {
  return /^(?:https?:)?\/\//.test(link.path) || link.path.startsWith('/')
    ? link.path
    : `${item.path || ''}${link.path}`;
}

function renderLinksPopup(host, trigger) {
  return html`
    <td-doc-popup placement="bottom" portalStyle="${portalStyle}">
      ${trigger}
      <div slot="content" class="TDesign-base-components-links">
        <div class="TDesign-base-components-links__web">
          <div class="TDesign-base-components-links__list">
            ${baseComponentsLinks.links.map(
              (item) => html`
                <div
                  class="link ${isActive(item.path)
                    ? "active"
                    : ""} ${!item.status ? "disabled" : ""}"
                >
                  <img class="icon" src="${item.icon}" />
                  <div class="details">
                    <span class="name">
                      ${item.name}
                      ${renderTag(item.status)}
                    </span>
                    <span class="desc">
                      ${item.status
                        ? `${item.desc}`
                        : "敬请期待"}
                    </span>
                    <div class="router">
                      ${item.links.map((i, index) => 
                        html`
                          <a target='${i.target || '_self'}' href="${resolveComponentLink(item, i)}">
                            ${i.name}
                          </a>
                          ${(index === item.links.length - 1) ? '' : html`<div class='divided'></div>`}
                        `  
                      )}
                    </div>
                  </div>
                </div>
              `
            )}
          </div>
        </div>
      </div>
    </td-doc-popup>
  `;
}

function renderToolsPopup(host, trigger) {
  return html`
    <td-doc-popup placement="bottom" portalStyle="${portalStyle}">
      ${trigger}
      <div slot="content" class="TDesign-base-components-links">
        <div class="TDesign-base-components-links__web">
          <div class="TDesign-base-components-links__list">
            ${baseComponentTools.links.map(
              (item) => html`
                <div
                  class="link ${isActive(item.path)
                    ? "active"
                    : ""} ${!item.status ? "disabled" : ""}"
                >
                  <img class="icon" src="${item.icon}" />
                  <div class="details">
                    <span class="name">
                      ${item.name}
                      ${renderTag(item.status)}
                    </span>
                    <span class="desc">
                      ${item.desc}
                    </span>
                    <div class="router">
                      <a target="${item.target || '_self'}" href="${item.path}">前往使用</a>
                    </div>
                  </div>
                </div>
              `
            )}
          </div>
        </div>
      </div>
    </td-doc-popup>
  `;
}

export function gitPath() {
  return "https://github.com/Tencent/tvision";
}

function renderLinks(host, headerList, platform, framework) {
  const gitLink = html`
    <a
      class="TDesign-header-nav__git"
      href="${gitPath(platform, framework)}"
      id="${platform}"
      target="_blank"
      aria-label="GitHub"
      title="GitHub"
    >
      <span
        class="TDesign-header-nav__git-icon"
        innerHTML="${githubIcon}"
      ></span>
    </a>
  `;

  const isBaseActive = () => {
    const [, basePath] = location.pathname.split("/");
    return baseComponentPrefix.includes(basePath) || (basePath === 'tchart' && !location.pathname.startsWith('/tchart/docs/'));
  };

  return headerList
    .map((item) => {
      if (item.type === "base") {
        const trigger = html`
          <span
            class="TDesign-header-nav__link ${isBaseActive() ? "active" : ""}"
          >
            ${item.name} <i class="icon" innerHTML="${fakeArrowIcon}"></i>
          </span>
        `;
        return renderLinksPopup(host, trigger);
      }
      if (item.type === "tool") {
        const trigger = html`
          <span
            class="TDesign-header-nav__link ${isBaseActive() ? "active" : ""}"
          >
            ${item.name} <i class="icon" innerHTML="${fakeArrowIcon}"></i>
          </span>
        `;
        return renderToolsPopup(host, trigger);
      }
      return html`
        <a
          class="TDesign-header-nav__link ${isActive(item.path)
            ? "active"
            : ""}"
          href="${item.path}"
          target="${item.target}"
          >${item.name}</a
        >
      `;
    })
    .concat(gitLink);
}

export default define({
  tag: "tvision-header",
  platform: "web",
  framework: "site",
  disabledTheme: true,
  notice: {
    get: (_host, lastValue) => lastValue || {},
    set: (_host, value) => value,
    connect: (host, key) => {
      if (!import.meta.env.VITE_SITE_NOTICE_URL) return;
      fetch(import.meta.env.VITE_SITE_NOTICE_URL)
        .then((res) => res.json())
        .then((res) => {
          host.notice = res;
        })
        .catch(console.error);
    },
  },
  collapseMenu: {
    get: (_host, lastValue) => lastValue || false,
    set: (_host, value) => value,
    connect: (host, key) => {
      function handleResize() {
        const isMobileResponse = window.innerWidth < 960;
        Object.assign(host, { [key]: isMobileResponse });
      }

      requestAnimationFrame(() => handleResize());

      window.addEventListener("resize", handleResize);

      return () => {
        window.removeEventListener("resize", handleResize);
      };
    },
  },
  render: (host) => {
    const { platform, framework, disabledTheme, collapseMenu } = host;
    return html`
      <header class="TDesign-header">
        <div class="TDesign-header-inner">
          <div class="TDesign-header-left">
            <tvision-logo></tvision-logo>
          </div>
          <div class="TDesign-header-nav">
            ${collapseMenu
              ? html`
                  <tvision-collapse-menu
                    disabledTheme="${disabledTheme}"
                    platform="${platform}"
                    framework="${framework}"
                    headerList="${headerList}"
                    baseComponentsLinks="${baseComponentsLinks}"
                    baseComponentTools="${baseComponentTools}"
                  >
                  </tvision-collapse-menu>
                `
              : html`
                  <div class="slot-search">
                    <slot name="search"></slot>
                  </div>
                  ${renderLinks(host, headerList, platform, framework)}
                  ${disabledTheme
                    ? html``
                    : html`<td-theme-tabs></td-theme-tabs>`}
                `}
          </div>
        </div>
      </header>
    `.css`${style}`;
  },
});
