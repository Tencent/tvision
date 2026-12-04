import React, { useRef, useMemo, useState } from 'react';
import { BasicTopo } from 'tvision-charts-component';
import { Button, Alert } from '../../controls.jsx';

export default function GroupTopo() {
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
          color: '#8a8a8a',
          width: 24,
          height: 24,
        },
        {
          id: 'subnet',
          path: 'M659.2 67.648a64 64 0 0 1 64 64V302.08h167.936a64 64 0 0 1 64 64v526.272a64 64 0 0 1-64 64H364.8a64 64 0 0 1-64-64V721.92H132.8a64 64 0 0 1-64-64V131.648a64 64 0 0 1 64-64H659.2z m104.384 361.92h-40.448l0.064 228.352a64 64 0 0 1-64 64H428.288v42.88a64 64 0 0 0 56.576 63.616l7.488 0.448h271.232a64 64 0 0 0 63.552-56.576l0.448-7.424V493.568a64 64 0 0 0-56.512-63.552l-7.488-0.448z',
          color: '#1296db',
          width: 24,
          height: 24,
        },
        {
          id: 'attachment',
          path: 'M939.52 331.38A465.39 465.39 0 1 0 976 512a462.4 462.4 0 0 0-36.48-180.62zM512 896c-211.74 0-384-172.26-384-384a382.29 382.29 0 0 1 90.31-247.12l540.81 540.81A382.29 382.29 0 0 1 512 896z m302.65-147.92L275.92 209.35A382.1 382.1 0 0 1 512 128c211.74 0 384 172.26 384 384a382.1 382.1 0 0 1-81.35 236.08z',
          color: '#d81e06',
          width: 12,
          height: 12,
        },
      ]);
      chart.network.add([
        {
          group: 'groups',
          data: { id: 'g1', name: 'groups-n1', collapsed: false },
          position: { x: 200, y: 100 },
          style: { width: 60, height: 60, image: 'subnet', border: 3, lineDash: [2, 2] },
        },
        {
          group: 'groups',
          data: { id: 'g2', name: 'groups-n2', collapsed: false },
          position: { x: 200, y: 100 },
          style: { width: 60, height: 60, image: 'subnet', border: 3, color: '#D2514C' },
        },
        {
          group: 'nodes',
          data: { id: 'n0', name: 'skywalking-watch', parentId: 'g1' },
          position: { x: 100, y: 100 },
          style: { width: 60, height: 60, image: 'application', color: '#D2514C', border: 2 },
        },
        {
          group: 'nodes',
          data: { id: 'n1', name: 'skywalking-agent', parentId: 'g1' },
          position: { x: 500, y: 200 },
          style: { width: 60, height: 60, image: 'application', color: '#D2514C', border: 2 },
        },
        {
          group: 'nodes',
          data: { id: 'n2', name: 'skywalking-agent2', parentId: 'g1' },
          position: { x: 100, y: 300 },
          style: { width: 60, height: 60, image: 'application' },
        },
        {
          group: 'nodes',
          data: { id: 'n3', name: 'skywalking-agent3', parentId: 'g2' },
          position: { x: 400, y: 500 },
          style: { width: 70, height: 70, image: 'application', color: '#F0A139', border: 2 },
        },
        {
          group: 'nodes',
          data: { id: 'n4', name: 'skywalking-agent4', parentId: 'g2' },
          position: { x: 100, y: 600 },
          style: { width: 70, height: 70, image: 'application', color: '#F0A139', border: 2 },
        },
        {
          group: 'nodes',
          data: { id: 'n5', name: 'skywalking-agent5', parentId: 'g2' },
          position: { x: 500, y: 600 },
          style: { width: 70, height: 70, image: 'application', color: '#F0A139', border: 2 },
        },
        {
          group: 'edges',
          data: { id: 'e0', source: 'n0', target: 'n1', name: 'e1-skywalking-agent' },
          style: { color: '#AAAAAA', width: 2, rotate: true },
          attachments: [{ id: 'attachment', image: 'attachment' }],
        },
        {
          group: 'edges',
          data: { id: 'e1', source: 'n1', target: 'n2', name: 'e2-skywalking-agent' },
          style: { color: '#AAAAAA', width: 2, rotate: true },
        },
        {
          group: 'edges',
          data: { id: 'e2', source: 'n1', target: 'n1', name: 'e3-skywalking-agent' },
          style: { color: '#AAAAAA', width: 2 },
        },
        {
          group: 'edges',
          data: { id: 'e3', source: 'n2', target: 'n3', name: 'e3-skywalking-agent2' },
          style: { color: '#AAAAAA', width: 2, rotate: true },
        },
        {
          group: 'edges',
          data: { id: 'e4', source: 'n3', target: 'n4', name: 'e3-skywalking-agent3' },
          style: { color: '#AAAAAA', width: 2, rotate: true, lineDash: [2, 2] },
        },
        {
          group: 'edges',
          data: { id: 'e5', source: 'n3', target: 'n5', name: 'e3-skywalking-agent4' },
          style: { color: '#AAAAAA', width: 2, rotate: true, lineDash: [2, 2] },
        },
      ]);

      // chart.network.layout('dagre', { rankDir: 'LR' });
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
        chartDom.current.network.layout('FruchtermanLayout', null, {
          onLayoutEnd: () => {
            setShowMsg(false);
          },
        });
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
      <Button title="Dagre布局-水平" onClick={() => bindClick('dagreH')}>
        Dagre布局-水平
      </Button>
      <Button title="Dagre布局-竖直" onClick={() => bindClick('dagreV')}>
        Dagre布局-竖直
      </Button>
      <Button title="FruchtermanLayout布局" onClick={() => bindClick('FruchtermanLayout')}>
        FruchtermanLayout布局
      </Button>
      <Button title="ForceLayout布局" onClick={() => bindClick('ForceLayout')}>
        ForceLayout布局
      </Button>
      <Button title="放大" onClick={() => bindClick('zoomOut')}>
        放大
      </Button>
      <Button title="缩小" onClick={() => bindClick('zoomIn')}>
        缩小
      </Button>
      <Button title="高亮路径" onClick={() => bindClick('highlight')}>
        高亮路径
      </Button>
      <Button title="取消高亮路径" onClick={() => bindClick('downplay')}>
        取消高亮路径
      </Button>
      {/* <Button title="恢复" onClick={() => bindClick('zoomReset')}>恢复缩放</Button> */}
      <Button title="删除" onClick={() => bindClick('remove')}>
        删除节点
      </Button>
      {showMsg && <Alert>FruchtermanLayout布局计算中...</Alert>}
      {mapRender}
    </>
  );
}
