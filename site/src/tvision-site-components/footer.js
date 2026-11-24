import { h } from 'vue';
import qrCode from './images/tvision-qrcode.svg?url';
import logo from './images/logo.svg?url';

const qrStyle = '.TDesign-doc__qrcode-inner{padding:12px;box-sizing:border-box;background-color:var(--bg-color-container);border-radius:6px}.TDesign-doc__qrcode-inner img{display:block;border-radius:2px}.TDesign-doc__qrcode-popup{width:auto!important;min-width:0!important}';

// The upstream footer supports footerLinks, but does not expose a slot for community buttons.
function addTVisionCommunity(footer) {
  const platforms = footer.shadowRoot?.querySelector('.TDesign-doc-footer__platforms');
  if (!platforms || platforms.querySelector('[data-tvision-community]')) return;

  const popup = document.createElement('td-doc-popup');
  popup.dataset.tvisionCommunity = '';
  popup.setAttribute('placement', 'top');
  popup.setAttribute('portal-class', 'TDesign-doc__qrcode-popup');
  popup.setAttribute('portal-style', qrStyle);

  const button = document.createElement('button');
  button.className = 'platform';
  button.type = 'button';
  button.setAttribute('aria-label', 'TVision 社群');
  button.title = 'TVision 社群';
  const iconViewport = document.createElement('span');
  iconViewport.style.cssText = 'display:block;width:24px;height:20px;overflow:hidden';
  const icon = document.createElement('img');
  icon.src = logo;
  icon.alt = '';
  icon.style.cssText = 'display:block;width:102.5px;height:20px;max-width:none';
  iconViewport.appendChild(icon);
  button.appendChild(iconViewport);

  const content = document.createElement('div');
  content.slot = 'content';
  content.className = 'TDesign-doc__qrcode-inner';
  const image = document.createElement('img');
  image.width = 120;
  image.height = 120;
  image.src = qrCode;
  image.alt = 'TVision 企业微信群二维码';
  content.appendChild(image);
  popup.append(button, content);
  platforms.appendChild(popup);
}

export default {
  name: 'TVisionFooter',
  inheritAttrs: false,
  render() {
    return h('td-doc-footer', this.$attrs);
  },
  mounted() {
    const footer = this.$el;
    const links = footer.footerLinks;
    if (Array.isArray(links) && links.length && !links[0].links.some((link) => link.name === 'TVision')) {
      footer.footerLinks = links.map((group, index) => index === 0
        ? { ...group, links: [...group.links, { name: 'TVision', url: 'https://tvision.tencent.com', target: '_self' }] }
        : group);
    }
    this.frame = requestAnimationFrame(() => {
      if (!footer.shadowRoot) return;
      this.observer = new MutationObserver(() => addTVisionCommunity(footer));
      this.observer.observe(footer.shadowRoot, { childList: true, subtree: true });
      addTVisionCommunity(footer);
    });
  },
  beforeUnmount() {
    cancelAnimationFrame(this.frame);
    this.observer?.disconnect();
  },
};
