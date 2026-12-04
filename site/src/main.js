/* eslint-disable */
import { createApp, defineAsyncComponent } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import {
  Button, Col, ColorPicker, Divider, Drawer, Form, FormItem, Icon, InputNumber,
  MessagePlugin, Popup, RadioButton, RadioGroup, Row, Slider, Switch, Tooltip,
} from 'tdesign-vue-next';
import routes from './routes';
// import routes from './old-routes';
import App from './App.vue';
import '@/style/index.less';

import 'tdesign-vue-next/es/style/index.css';

// import site webcomponents
import '@tdesign/site-components/lib/site.es.js';
import TVisionFooter from './tvision-site-components/footer';
import './tvision-site-components/td-logo';
import './tvision-site-components/td-header';
import './tvision-site-components/td-header/td-collapse-menu';
import '@tdesign/site-components/lib/styles/style.css';
import '@tdesign/site-components/lib/styles/prism-theme.less';
import '@tdesign/site-components/lib/styles/prism-theme-dark.less';
import './style/style.css'; // override some td style

const app = createApp(App);
app.component('tvision-footer', TVisionFooter);
app.component('TvisionCharts', defineAsyncComponent(() => import('tvision-charts-vue-next')));
[
  Button, Col, ColorPicker, Divider, Drawer, Form, FormItem, Icon, InputNumber,
  Popup, RadioButton, RadioGroup, Row, Slider, Switch, Tooltip,
].forEach(component => app.use(component));
app.config.globalProperties.$message = MessagePlugin;
const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition;
    const switchingGuide = to.meta.quickStart && from.meta.quickStart && to.path !== from.path;
    if (to.hash && (to.path !== from.path || to.hash !== from.hash)) {
      const anchor = document.getElementById(to.hash.slice(1));
      if (anchor) return { el: anchor, top: 88 };
    }
    return switchingGuide ? { top: 0 } : false;
  },
});
app.use(router);

router.beforeEach((to, from) => {
  if (to.name !== from.name && !(to.meta.quickStart && from.meta.quickStart)) {
    window.NProgress && NProgress.start?.();
  }
});

router.afterEach(() => {
  window.NProgress && NProgress.done?.();
  document.querySelector('td-stats')?.track?.();
});

app.mount('#app');
