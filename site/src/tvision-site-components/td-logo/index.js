import { html, define } from 'hybrids';
import style from './style.less?inline';
import portalStyle from './portal.less?inline';
import logoIcon from '@/tvision-site-components/images/logo.svg?raw';
import menuApplicationIcon from '@/tvision-site-components/images/menu-application.svg?raw';
import chevronRightIcon from '@/tvision-site-components/images/chevron-right.svg?raw';
import { logoMenuConfigCdn, logoMenuSvgPrefix } from '@/tvision-site-components/config';

function renderList(list = []) {
  return html`
    <div class="list">
      ${list.map(item => (html`
        <a class="item" href="${item.url}" target="${item.target}">
          <img class="icon" src="${logoMenuSvgPrefix}/${item.key}.svg" />
          <div class="details">
            <span class="name">${item.title}</span>
            <span class="desc">${item.desc}</span>
          </div>
        </a>`))
      }
    </div>`;
}

function renderMenu(list) {
  const len = list.length;
  return list.map((item, index) => html`
    ${
      item.category_url ? html`
        <a href="${item.category_url}" class="title" target="${item.target}">
          ${item.category_title} <i innerHTML="${chevronRightIcon}"></i>
        </a>
      ` : html`
        <span class="title">
          ${item.category_title}
        </span>
      `
    }
    ${renderList(item.children)}
    ${index < (len - 1) ? html`<div class="line"></div>` : html``}
  `);
}

function renderHomeLogo() {
  return html`
      <a class="home" href="/tchart/chart/overview" title="TVision">
        <svg width="123" height="24" viewBox="0 0 123 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M46.7956 5.93989H41.7018L38.5561 23.7922H34.8195L37.9652 5.93989H32.8555L33.4143 2.87402H47.3544L46.7956 5.93989Z" fill="currentcolor"/>
        <path d="M66.9177 2.87402L56.1393 23.8081H51.9397L49.3369 2.87402H53.0096L54.9736 19.5766L63.4686 2.87402H66.9177Z" fill="currentcolor"/>
        <path d="M68.3233 8.12714H71.7564L69.0259 23.8078H65.5928L68.3233 8.12714ZM69.3453 2.02734H72.8902L72.2515 5.57225H68.7065L69.3453 2.02734Z" fill="currentcolor"/>
        <path d="M72.2812 21.0135H78.8282C79.914 21.0135 80.1056 20.8538 80.2972 19.768L80.5527 18.2989C80.6006 18.0275 80.6325 17.8039 80.6325 17.6602C80.6325 17.293 80.4409 17.245 79.8022 17.245H76.6246C74.1974 17.245 73.383 16.782 73.383 15.2011C73.383 14.5944 73.4948 13.8119 73.6545 12.9017L73.8781 11.6562C74.4369 8.47859 75.2673 8.11133 78.381 8.11133H85.3751L84.2094 10.9057H78.381C77.2952 10.9057 77.1036 11.0654 76.912 12.1512L76.6884 13.3968C76.6405 13.6682 76.6086 13.8918 76.6086 14.0355C76.6086 14.4027 76.8002 14.4506 77.4389 14.4506H80.7603C83.1874 14.4506 84.0018 14.9137 84.0018 16.4946C84.0018 17.1013 83.89 17.8838 83.7303 18.7939L83.4269 20.5345C82.9319 23.4087 82.1016 23.7919 78.8441 23.7919H72.7922L72.2812 21.0135Z" fill="currentcolor"/>
        <path d="M88.2647 8.12714H91.6978L88.9673 23.8078H85.5342L88.2647 8.12714ZM89.2867 2.02734H92.8316L92.1929 5.57225H88.648L89.2867 2.02734Z" fill="currentcolor"/>
        <path d="M92.2871 20.3747C92.2871 19.7359 92.3989 18.8258 92.6544 17.4206L93.3729 13.3487C94.1394 8.92557 95.2252 7.93555 99.84 7.93555H101.74C105.253 7.93555 106.722 8.9096 106.722 11.5603C106.722 12.199 106.61 13.1092 106.355 14.5144L105.636 18.5862C104.87 23.0094 103.784 23.9994 99.1693 23.9994H97.2691C93.7562 23.9994 92.2871 23.0254 92.2871 20.3747ZM99.3929 21.205C101.501 21.205 101.852 20.5663 102.219 18.5543L102.938 14.4824C103.161 13.3008 103.273 12.5982 103.273 12.1032C103.273 10.9216 102.666 10.698 100.862 10.698H99.6164C97.5087 10.698 97.1574 11.3367 96.7901 13.3487L96.0715 17.4206C95.848 18.6022 95.7362 19.3048 95.7362 19.7998C95.7362 20.9814 96.3111 21.205 98.1474 21.205H99.3929Z" fill="currentcolor"/>
        <path d="M122.372 10.9536C122.372 11.7041 122.212 12.7261 121.925 14.3229L120.264 23.8079H116.831L118.524 14.3229C118.715 13.2371 118.795 12.5504 118.795 12.1353C118.795 11.1612 118.38 10.9696 117.087 10.9696H113.047L110.811 23.7919H107.378L110.108 8.11133H117.709C121.27 8.1273 122.372 8.95763 122.372 10.9536Z" fill="currentcolor"/>
        <path d="M16.3616 23.7924H10.6131C10.4375 23.7924 10.3097 23.6008 10.3895 23.4411L22.174 0.303393C22.2698 0.111776 22.4614 0 22.669 0H27.8586C28.2738 0 28.5452 0.431137 28.3536 0.81437L16.7768 23.5369C16.6969 23.6806 16.5372 23.7924 16.3616 23.7924Z" fill="url(#paint0_linear_32_172249)"/>
        <path d="M7.05173 5.94011H1.39904C1.12758 5.94011 0.904028 5.7485 0.856123 5.47704L0.00981701 0.65469C-0.0540552 0.319361 0.201434 0 0.552731 0H5.53476C5.80622 0 6.02977 0.191617 6.07767 0.463073L7.05173 5.94011Z" fill="#FFC000"/>
        <path d="M16.4429 23.7927H10.5986C10.3751 23.7927 10.1675 23.633 10.1355 23.4095L7.05371 5.94043H13.0258C13.2972 5.94043 13.5208 6.13205 13.5687 6.4035L16.6026 23.5851C16.6186 23.6969 16.5387 23.7927 16.4429 23.7927Z" fill="url(#paint1_linear_32_172249)"/>
        <defs>
        <linearGradient id="paint0_linear_32_172249" x1="12.0357" y1="26.6557" x2="11.898" y2="-1.00627" gradientUnits="userSpaceOnUse">
        <stop stop-color="#FF3F2B"/>
        <stop offset="1" stop-color="#FF9588"/>
        </linearGradient>
        <linearGradient id="paint1_linear_32_172249" x1="13.6401" y1="24.7618" x2="13.5492" y2="6.56121" gradientUnits="userSpaceOnUse">
        <stop stop-color="#0064FF"/>
        <stop offset="0.181" stop-color="#006FFE"/>
        <stop offset="0.5009" stop-color="#008DFC"/>
        <stop offset="0.9194" stop-color="#00BDF9"/>
        <stop offset="1" stop-color="#00C7F8"/>
        </linearGradient>
        </defs>
        </svg>
      </a>
  `;
}

export default define({
  tag: 'tvision-logo',
  menuList: { value: [] },
  menuConfig: {
    value: false,
    connect: (host) => {
      fetch(logoMenuConfigCdn).then(res => res.json()).then(menuList => {
        // 整理 menu 字段
        menuList.forEach(menu => {
          menu.target = '_blank';
          menu.children.forEach(child => {
            if (child.url.includes('tdesign')) {
              child.target = '_self';
            } else {
              child.target = '_blank';
            }
          });
        });
        Object.assign(host, { menuList });
      }).catch(error => console.error('Could not load the TVision logo menu', error));
    },
  },
  render: ({ menuList }) => html`
    <style>${style}</style>

    <div class="TDesign-header-logo">
      <td-doc-popup portalStyle="${portalStyle}" placement="bottom-start">
        <div class="TDesign-header-logo__menu" innerHTML=${menuApplicationIcon}></div>
        <div slot="content" class="TDesign-header-logo__content">
          ${renderMenu(menuList)}
        </div>
      </td-doc-popup>
      <span class="divider"></span>
      ${renderHomeLogo()}
    </div>
  `,
});
