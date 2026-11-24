import { html, define } from 'hybrids';
import style from './style.less?inline';
import portalStyle from './portal.less?inline';
import bulletpointIcon  from '@/tvision-site-components/images/bulletpoint.svg?raw';
import githubIcon from '@/tvision-site-components/images/github.svg?raw';
import { gitPath, handleLinkClick, resolveComponentLink } from '../index';

function renderLinks({headerList, baseComponentTools, baseComponentsLinks, platform, framework}) {
  const gitLink = html`
    <a class="link" href="${gitPath(platform, framework)}" id="${platform}" target="_blank">
      <span class="github-icon" innerHTML="${githubIcon}"></span>
      <span>GitHub</span>
    </a>
  `;
  const isActive = (path) => location.pathname.includes(path);

  let baseLinks = [html`<div class="divider"></div>`];

  const renderNavs = headerList.map((item) => {
    if (item.type === 'base') {
      baseLinks.push(html`<div class="title">图表组件</div>`);
      const webLinks = baseComponentsLinks.links.flatMap((item) => item.links.map((link) => html`
        <a class="link ${!item.status ? 'disabled' : ''}"
          href="${resolveComponentLink(item, link)}"
          target="${link.target || '_self'}"
        >
          <img class="icon" src="${item.icon}" />
          ${item.name} · ${link.name}
        </a>
      `));
      baseLinks.push(...webLinks);
      return html``;
    }

    if (item.type === 'tool') {

      
      const webLinks = baseComponentTools.links.map((item) => html`
        <a
          class="link ${isActive(item.path) ? 'active' : ''} ${!item.status ? 'disabled' : ''}"
          onclick=${(host, e) => handleLinkClick(host, e, item)}
        >
          <img class="icon" src="${item.icon}" />
          ${item.name}
        </a>
      `);
      // baseLinks.push(html`<div class="title">Web 桌面端组件</div>`);
      baseLinks.push(...webLinks);
      return html``;
    }

    return html`<a class="link ${isActive(item.path) ? 'active' : ''}" href="${item.path}">${item.name}</a>`;
  }).concat(gitLink);

  if (baseLinks.length > 1) renderNavs.splice(1, 0, ...baseLinks);
  return renderNavs;
}

export default define({
  tag: 'tvision-collapse-menu',
  headerList: {
    get: (_host, lastValue) => lastValue || [],
    set: (_host, value) => value,
  },
  baseComponentsLinks: {
    get: (_host, lastValue) => lastValue || [],
    set: (_host, value) => value,
  },
  baseComponentTools: {
    get: (_host, lastValue) => lastValue || [],
    set: (_host, value) => value,
  },
  platform: 'web',
  framework: 'vue',
  disabledTheme: false,
  render: (host) => html`
    <div class="TDesign-collapse-menu">
      <td-doc-popup portalStyle="${portalStyle}" trigger-type="click">
        <div class="collapse-icon" innerHTML="${bulletpointIcon}"></div>
        <div slot="content" class="TDesign-collapse-menu__list">
          ${renderLinks(host)}
          ${host.disabledTheme ? html`` : html`<td-theme-tabs></td-theme-tabs>`}
        </div>
      </td-doc-popup>
    </div>
  `.css`${style}`,
});
