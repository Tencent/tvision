import {
  defineComponent,
  h,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  watch,
} from 'vue';
import { Chart as TCharts } from 'tvision-charts';
import type { ChartOption } from 'tvision-charts/dist2/types/export/options';

interface ChartComponentData {
  instance: TCharts | null;
  instanceFirstUpdated: boolean;
}

export default defineComponent({
  name: 'TvisionCharts',
  props: {
    /** 图表类型 */
    chartType: {
      type: String,
      required: true,
    },
    /** 图表配置 */
    options: {
      type: Object,
      required: true,
    },
    /** 主题名称 */
    theme: String,
    /** 图表绘制后。返回当前图表实例 */
    onChartReady: Function,
    /** 图表更新后。返回当前图表实例 */
    onChartUpdated: Function,
    /** 图表销毁 */
    onChartDestroyed: Function,
  },
  setup(props, context) {
    const { attrs } = context;
    const containerRef = ref<HTMLElement>();
    const data = reactive<ChartComponentData>({
      instance: null,
      instanceFirstUpdated: true,
    });
    /**
     * 渲染图表
     * @returns
     */
    const renderChart = () => {
      if (!containerRef.value || !props.chartType) return;
      if (!data.instance) {
        data.instance = new TCharts(props.chartType, containerRef.value);
        if (typeof props.onChartReady === 'function') {
          props.onChartReady(data.instance);
        }
      }
    };
    /**
     * 更新图表
     * @param updateOption
     */
    const updateChart = (updateOption?: ChartOption) => {
      if (data.instance && (updateOption || props.options)) {
        data.instance.setOption((updateOption || props.options) as ChartOption, props.theme || '');
        if (!data.instanceFirstUpdated && typeof props.onChartUpdated === 'function') {
          props.onChartUpdated(data.instance);
        }
        data.instanceFirstUpdated = false;
      }
    };
    /**
     * 销毁图表
     */
    const destroyChart = () => {
      data.instance?.destroy();
      data.instance = null;
      data.instanceFirstUpdated = true;
      if (typeof props.onChartDestroyed === 'function') {
        props.onChartDestroyed();
      }
    };
    /**
     * 卸载完成
     */
    onMounted(() => {
      // 延迟初始化图表，以防止容器尺寸在后续同步代码或者微任务队列中被修改导致图表尺寸有误
      nextTick(() => {
        renderChart();
        updateChart();
      });
    });
    /**
     * 卸载前调用
     */
    onBeforeUnmount(() => {
      destroyChart();
    });

    watch(
      [
        () => props.chartType,
        () => props.theme,
        () => props.options,
      ],
      () => {
        updateChart();
      },
      { deep: true },
    );

    return () => h(
      'div',
      {
        ref: containerRef,
        ...attrs,
      },
    );
  },
});
