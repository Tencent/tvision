import { Component, Plugin } from 'vue';
import Chart from './component';

// 组件名
const TAG_NAME = 'TvisionCharts';

function withInstall(component: Component & Plugin) {
  const cmp = component;
  // 组件注册
  cmp.install = (app, name?: string) => {
    app.component(name || cmp.name || TAG_NAME, cmp);
  };
  return cmp;
}

export default withInstall(Chart as unknown as Component & Plugin);
