<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
  title: {
    text: '即时通讯社会族群分布',
    show: true,
  },
  xAxis: {
    boundaryGap: false,
    data: ['学生', '体制内', '白领', '蓝领', '农民', '个体户', '无业者', '其他'],
    title: {
      text: '职业',
      show: true,
    }
  },
  yAxis: {
    type: 'value',
    title: {
      text: '分布',
      show: true,
    }
  },
  series: [
    {
      name: '产品A',
      type: 'line',
      data: [320, 332, 301, 334, 390, 320, 332, 301],
      stack: 'a',
    },
    {
      name: '产品B',
      type: 'line',
      data: [220, 182, 191, 234, 290, 220, 182, 191],
      stack: 'a',
    },
    {
      name: '产品C',
      type: 'line',
      data: [150, 232, 201, 154, 190, 150, 232, 201],
      stack: 'a',
    },
  ],
})
const theme = ref('tvision');
const chartType = ref('line');
const ready = (...args: any[]) => {
  console.log('ready', ...args);
}
const updated = (...args: any[]) => {
  console.log('updated', ...args);
}
const destroyed = (...args: any[]) => {
  console.log('destroyed', ...args);
}
const toggleArea = () => {
  try {
    options.value.series.forEach(s => {
      // @ts-ignore
      if (s.areaStyle) {
        // @ts-ignore
        delete s.areaStyle;
      } else {
        // @ts-ignore
        s.areaStyle = {
          opacity: 0.15,
        };
      }
    });
  } catch(err) {
    console.warn(err);
  }
};
const toggleType = () => {
  const isLine = chartType.value === 'line';
  options.value.xAxis.boundaryGap = isLine ? true : false;
  options.value.series.forEach(s => s.type = isLine ? 'bar' : 'line');
  chartType.value = isLine ? 'bar' : 'line';
};
const toggleTheme = () => {
  theme.value = /dark$/.test(theme.value) ? 'tvision' : 'tvision.dark';
};
</script>

<template>
  <div>
    <p>TVision T1 Vue 示例</p>
    <tvision-charts class="chart"
      :style="{ background: theme === 'tvision' ? '#fff' : '#242424' }"
      :chartType="chartType"
      :options="options"
      :theme="theme"
      :onChartReady="ready"
      :onChartUpdated="updated"
      :onChartDestroyed="destroyed"
    />
    <p>
      <button @click="toggleArea">折线图/面积图切换</button>
    </p>
    <p>
      <button @click="toggleType">折线图/柱状图切换</button>
    </p>
    <p>
      <button @click="toggleTheme">深浅模式切换</button>
    </p>
  </div>
</template>

<style scoped>
.logo {
  height: 6em;
  padding: 1.5em;
  will-change: filter;
  transition: filter 300ms;
}
.logo:hover {
  filter: drop-shadow(0 0 2em #646cffaa);
}
.logo.vue:hover {
  filter: drop-shadow(0 0 2em #42b883aa);
}

.chart {
  width: 800px;
  height: 500px;
}
</style>
