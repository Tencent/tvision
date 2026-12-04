import React, { useRef, useMemo, useState } from 'react';
import { BasicTopo } from 'tvision-charts-component';
import { Button, Alert } from '../../controls.jsx';

export default function Basic() {
  const chartDom = useRef(null);
  const [showMsg, setShowMsg] = useState(false);
  const options = {
    grid: { left: 300, right: 0, bottom: 0, top: 300, containLabel: true },
    hooks: {
      locationChanged: (pipelines) => {
        console.log(pipelines);
      },
    },
    tooltip: {
      trigger: 'item',
      formatter: (items) => {
        const content = `节点ID: ${items.id}<br />`;
        // console.log('tooltip', items)
        return content;
      },
    },
    chartRef: (chart) => {
      chartDom.current = chart;
      chart.network.registerImages([
        {
          id: 'application',
          path: 'M48.872727 446.836364C23.272727 446.836364 0 425.890909 0 397.963636v-349.090909C0 20.945455 20.945455 0 48.872727 0h351.418182c25.6 0 48.872727 20.945455 48.872727 48.872727v351.418182c0 25.6-20.945455 48.872727-48.872727 48.872727H48.872727zM623.709091 446.836364c-25.6 0-48.872727-20.945455-48.872727-48.872728v-349.090909c0-25.6 20.945455-48.872727 48.872727-48.872727h351.418182c27.927273 0 48.872727 20.945455 48.872727 48.872727v351.418182c0 25.6-20.945455 48.872727-48.872727 48.872727H623.709091zM48.872727 1024C20.945455 1024 0 1003.054545 0 975.127273V623.709091c0-25.6 20.945455-48.872727 48.872727-48.872727h351.418182c25.6 0 48.872727 20.945455 48.872727 48.872727v351.418182c0 25.6-20.945455 48.872727-48.872727 48.872727H48.872727zM623.709091 1024c-25.6 0-48.872727-20.945455-48.872727-48.872727V623.709091c0-25.6 20.945455-48.872727 48.872727-48.872727h351.418182c25.6 0 48.872727 20.945455 48.872727 48.872727v351.418182c0 25.6-20.945455 48.872727-48.872727 48.872727H623.709091z',
          color: '#AAAAAA',
          width: 24,
          height: 24,
        },
        {
          id: 'database',
          path: 'M170.666667 798.464V262.101333C170.666667 235.178667 192.512 213.333333 219.434667 213.333333h585.130666C831.488 213.333333 853.333333 235.178667 853.333333 262.101333v536.362667c0 26.922667-21.845333 48.768-48.768 48.768H219.434667A48.768 48.768 0 0 1 170.666667 798.464z m48.768-146.261333v146.261333h585.130666v-146.261333H219.434667z m0-48.768h585.130666v-146.304H219.434667v146.304z m0-195.072h585.130666V262.101333H219.434667V408.32z m73.130666-97.493334h97.536a24.362667 24.362667 0 1 1 0 48.768H292.565333a24.362667 24.362667 0 1 1 0-48.768z m0 195.029334h97.536a24.362667 24.362667 0 1 1 0 48.768H292.565333a24.362667 24.362667 0 0 1 0-48.768z m0 195.072h97.536a24.362667 24.362667 0 0 1 0 48.725333H292.565333a24.362667 24.362667 0 0 1 0-48.725333z',
          color: '#AAAAAA',
          width: 24,
          height: 24,
        },
      ]);
      chart.network.add([
        { group: 'nodes', data: { id: 'n0', name: 'skywalking-watch' }, position: { x: 100, y: 100 }, style: { width: 60, height: 60, image: 'application', color: '#D2514C', border: 4 } },
        { group: 'nodes', data: { id: 'n1', name: 'skywalking-agent' }, position: { x: 300, y: 300 }, style: { width: 60, height: 60, image: 'application', color: '#D2514C', border: 4 } },
        { group: 'nodes', data: { id: 'n2', name: 'skywalking-agent2' }, position: { x: 500, y: 100 }, style: { width: 60, height: 60, image: 'application' } },
        { group: 'nodes', data: { id: 'n3', name: 'skywalking-agent3' }, position: { x: 300, y: 500 }, style: { width: 70, height: 70, image: 'application', color: '#F0A139', border: 5 } },
        { group: 'edges', data: { id: 'e0', source: 'n0', target: 'n1', name: 'e1-skywalking-agent'  }, style: { color: '#AAAAAA', width: 2, rotate: true }, attachments: [{ id: 'attachment', image: 'attachment' }] },
        { group: 'edges', data: { id: 'e1', source: 'n1', target: 'n2', name: 'e2-skywalking-agent' }, style: { color: '#AAAAAA', width: 2, rotate: true } },
        { group: 'edges', data: { id: 'e2', source: 'n1', target: 'n1', name: 'e3-skywalking-agent' }, style: { color: '#AAAAAA', width: 2 } },
      ]);
    // chart.network.layout('FruchtermanLayout');
    },
  };

  function bindClick(e) {
    switch (e) {
      case 'zoomOut':
        chartDom.current.network.zoomOut();
        break;
      case 'zoomIn':
        chartDom.current.network.zoomIn();
        break;
      case 'zoomReset':
        chartDom.current.network.zoomReset();
        break;
      case 'remove':
        chartDom.current.network.remove('n0');
        break;
      case 'highlight':
        chartDom.current.dispatchAction({
          type: 'highlight',
          seriesName: ['n0', 'n1', 'e0'],
        });
        break;
      case 'downplay':
        chartDom.current.dispatchAction({
          type: 'downplay',
        });
        break;
      case 'dagreH':
        chartDom.current.network.layout('dagre', { rankDir: 'LR' });
        break;
      case 'dagreV':
        chartDom.current.network.layout('dagre', { rankDir: 'TB' });
        break;
      case 'FruchtermanLayout':
        setShowMsg(true);
        chartDom.current.network.layout('FruchtermanLayout', null, { onLayoutEnd: () => {
          setShowMsg(false);
        } });
        break;
      case 'ForceLayout':
        chartDom.current.network.layout('ForceLayout');
        break;
      case 'springy':
        chartDom.current.network.layout('springy');
        break;
      default:
        break;
    }
  }

  // 防止无关属性变更引起图表重新初始化
  const mapRender = useMemo(() => <BasicTopo height={850} {...options} />, []);

  return (
    <>
      <Button  title="Dagre布局-水平" onClick={() => bindClick('dagreH')}>Dagre布局-水平</Button>
      <Button  title="Dagre布局-竖直" onClick={() => bindClick('dagreV')}>Dagre布局-竖直</Button>
      <Button title="FruchtermanLayout布局" onClick={() => bindClick('FruchtermanLayout')}>FruchtermanLayout布局</Button>
      <Button  title="ForceLayout布局" onClick={() => bindClick('ForceLayout')}>ForceLayout布局</Button>
      <Button title="放大" onClick={() => bindClick('zoomOut')}>放大</Button>
      <Button  title="缩小" onClick={() => bindClick('zoomIn')}>缩小</Button>
      {showMsg && <Alert>FruchtermanLayout布局计算中...</Alert>}
      {mapRender}
    </>
  );
}
