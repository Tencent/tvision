import { html, define } from 'hybrids'
import style from './style.less?inline'
import portalStyle from './portal.less?inline'
import bulletpointIcon from '@/tvision-site-components/images/bulletpoint.svg?raw'
import githubIcon from '@/tvision-site-components/images/github.svg?raw'
import { gitPath, resolveComponentLink } from '../index'

function renderLinks ({ headerList, platform, framework }) {
  const gitLink = html`
    <a class="link" href="${gitPath(platform, framework)}" id="${platform}" target="_blank">
      <span class="github-icon" innerHTML="${githubIcon}"></span>
      <span>GitHub</span>
    </a>
  `
  const isActive = (path) => location.pathname.includes(path)

  return headerList.flatMap((item) => {
    if (item.type === 'dropdown') {
      const links = item.groups.flatMap((group) => group.links.map((link) => html`
        <a class="link ${!group.status ? 'disabled' : ''}"
          href="${resolveComponentLink(group, link)}"
          target="${link.target || '_self'}"
        >
          <img class="icon" src="${group.icon}" />
          ${group.name} · ${link.name}
        </a>
      `))
      return [
        html`<div class="divider"></div><div class="title">${item.name}</div>`,
        ...links,
        html`<div class="divider"></div>`
      ]
    }

    return html`<a class="link ${isActive(item.path) ? 'active' : ''}" href="${item.path}">${item.name}</a>`
  }).concat(gitLink)
}

export default define({
  tag: 'tvision-collapse-menu',
  headerList: { value: [] },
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
  `.css`${style}`
})
