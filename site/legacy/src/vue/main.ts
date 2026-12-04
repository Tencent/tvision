import { createApp } from 'vue';
import './style.css';
import App from './App.vue';
import TvisionCharts from 'tvision-charts-vue-next';

const app = createApp(App);
app.use(TvisionCharts);
app.mount('#app');
