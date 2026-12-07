// 同步自 https://github.com/Tencent/tdesign/tree/main/packages/site-components/src/components/td-doc-footer
// TVision 定制：移除社群二维码模块（TDesign-doc-footer__community），同步上游时注意保留
/* eslint-disable indent -- 保持与上游模板排版一致，便于 diff 同步 */
import { html, define } from 'hybrids'
import {
  getFooterConfig,
  getFooterLocale,
  fetchEcosystemConfig,
  getEcosystemLinkTarget
} from '@/tvision-site-components/config/footer'
import { patchShadowDomIntoDom } from '@/tvision-site-components/utils'
import tencentCloudIcon from '@/tvision-site-components/images/footer/tencentcloud-logo.svg?raw'
import committeeIcon from '@/tvision-site-components/images/footer/committee-logo.svg?raw'
import tvisionLogo from '@/tvision-site-components/images/logo.svg?raw'

import style from './style.less?inline'

const locale = getFooterLocale()
const currentYear = new Date().getFullYear()

// TVision 定制：上游 td-doc-content 在 document scroll 时用 querySelector('td-doc-footer')
// 计算吸顶目录的下界，标签改名后取不到页脚，目录会盖住页脚。这里在 window scroll
// （晚于 document 上的监听触发）按同样规则补上限制，常量与上游保持一致。
const TOC_FIXED_TOP = 152
const TOC_FOOTER_GAP = 60

function limitTocByFooter (host) {
  const onScroll = () => {
    const footerTop = host.getBoundingClientRect().top
    document.querySelectorAll('.tdesign-toc_container').forEach((toc) => {
      if (toc.style.position !== 'fixed') return
      toc.style.top = `${Math.min(TOC_FIXED_TOP, footerTop - toc.offsetHeight - TOC_FOOTER_GAP)}px`
    })
  }
  window.addEventListener('scroll', onScroll)
  return () => window.removeEventListener('scroll', onScroll)
}

export default define({
  tag: 'tvision-footer',
  platform: 'web',
  mode: 'default',
  footerLinks: {
    value: (_host, value) => value || getFooterConfig(),
    connect: (host) => {
      fetchEcosystemConfig()
        .then((categories) => {
          const links = categories.flatMap((category) =>
            category.items.map((item) => ({
              name: item.name,
              url: item.url,
              target: getEcosystemLinkTarget(item.url)
            }))
          )
          host.footerLinks = host.footerLinks.map((group) => (group.desktopOnly ? { ...group, links } : group))
        })
        .catch(console.error)
    }
  },
  patchDom: {
    value: (_host, v) => v || false,
    connect: patchShadowDomIntoDom
  },
  tocLimit: {
    value: undefined,
    connect: limitTocByFooter
  },
  render: (host) => {
    return html`
      <footer class="TDesign-doc-footer ${host.mode === 'site' ? 'TDesign-doc-footer--site' : ''}">
        <div class="TDesign-doc-footer__inner">
          <section class="TDesign-doc-footer__main">
            <div class="TDesign-doc-footer__brand">
              <span class="TDesign-doc-footer__brand-logo" aria-label="TVision" innerHTML="${tvisionLogo}"></span>
              <p>${locale.brandDescription}</p>
            </div>
            <nav class="TDesign-doc-footer__links" aria-label="${locale.navigationLabel}">
              ${host.footerLinks.map(
                (item) => html`
                  <div class="TDesign-doc-footer__links-group ${item.desktopOnly ? 'is-desktop-only' : ''}">
                    <p class="title">${item.title}</p>
                    <div class="links">
                      ${item.links.map(
                        (link) => html`
                          <a class="link" href="${link.url}" target="${link.target}">
                            <span>${link.name}</span>
                          </a>
                        `
                      )}
                    </div>
                  </div>
                `
              )}
            </nav>
          </section>

          <section class="TDesign-doc-footer__legal">
            <p class="copyright">
              Copyright &copy; 1998 - ${currentYear} Tencent. All Rights Reserved. ${locale.copyright}
            </p>
            <div class="TDesign-doc-footer__company-logos">
              <i class="company-logo committee" innerHTML="${committeeIcon}"></i>
              <a
                class="company-logo cloud"
                href="https://cloud.tencent.com/"
                target="_blank"
                aria-label="${locale.tencentCloud}"
                innerHTML="${tencentCloudIcon}"
              ></a>
            </div>
          </section>
        </div>
      </footer>
    `.css`${style}`
  }
})
