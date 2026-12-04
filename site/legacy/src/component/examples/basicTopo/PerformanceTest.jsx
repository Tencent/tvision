import React, { useRef, useMemo, useState } from 'react';
import { BasicTopo } from 'tvision-charts-component';
import { Button, InputNumber, Text, message } from '../../controls.jsx';

export default function PerformanceTest() {
  const chartDom = useRef(null);
  const [rowCount, setRowCount] = useState(100);
  const [columnCount, setColumnCount] = useState(100);

  const options = {
    grid: { left: 300, right: 0, bottom: 0, top: 300, containLabel: true },
    // 如果需要定制节点label的最大长度，在props中增加node配置
    node: {
      maxLabelLen: 130,
    },
    tooltip: {
      trigger: 'item',
      formatter: items => {
        const content = `节点ID: ${items.id}<br />`;
        // console.log('tooltip', items)
        return content;
      },
    },
    chartRef: chart => {
      chartDom.current = chart;
      chart.network.registerImages([
        {
          id: 'application',
          path: 'M48.872727 446.836364C23.272727 446.836364 0 425.890909 0 397.963636v-349.090909C0 20.945455 20.945455 0 48.872727 0h351.418182c25.6 0 48.872727 20.945455 48.872727 48.872727v351.418182c0 25.6-20.945455 48.872727-48.872727 48.872727H48.872727zM623.709091 446.836364c-25.6 0-48.872727-20.945455-48.872727-48.872728v-349.090909c0-25.6 20.945455-48.872727 48.872727-48.872727h351.418182c27.927273 0 48.872727 20.945455 48.872727 48.872727v351.418182c0 25.6-20.945455 48.872727-48.872727 48.872727H623.709091zM48.872727 1024C20.945455 1024 0 1003.054545 0 975.127273V623.709091c0-25.6 20.945455-48.872727 48.872727-48.872727h351.418182c25.6 0 48.872727 20.945455 48.872727 48.872727v351.418182c0 25.6-20.945455 48.872727-48.872727 48.872727H48.872727zM623.709091 1024c-25.6 0-48.872727-20.945455-48.872727-48.872727V623.709091c0-25.6 20.945455-48.872727 48.872727-48.872727h351.418182c25.6 0 48.872727 20.945455 48.872727 48.872727v351.418182c0 25.6-20.945455 48.872727-48.872727 48.872727H623.709091z',
          color: '#AAAAAA',
          width: 32,
          height: 32,
        },
        {
          id: 'database',
          path: 'M170.666667 798.464V262.101333C170.666667 235.178667 192.512 213.333333 219.434667 213.333333h585.130666C831.488 213.333333 853.333333 235.178667 853.333333 262.101333v536.362667c0 26.922667-21.845333 48.768-48.768 48.768H219.434667A48.768 48.768 0 0 1 170.666667 798.464z m48.768-146.261333v146.261333h585.130666v-146.261333H219.434667z m0-48.768h585.130666v-146.304H219.434667v146.304z m0-195.072h585.130666V262.101333H219.434667V408.32z m73.130666-97.493334h97.536a24.362667 24.362667 0 1 1 0 48.768H292.565333a24.362667 24.362667 0 1 1 0-48.768z m0 195.029334h97.536a24.362667 24.362667 0 1 1 0 48.768H292.565333a24.362667 24.362667 0 0 1 0-48.768z m0 195.072h97.536a24.362667 24.362667 0 0 1 0 48.725333H292.565333a24.362667 24.362667 0 0 1 0-48.725333z',
          color: '#AAAAAA',
          width: 32,
          height: 32,
        },
      ]);
      chart.network.removeAll();
      let i = 0,
        j = 0,
        name;
      const rowCount = 100;
      const columnCount = 100;
      const nodeList = [];
      const linkList = [];
      for (j = 0; j < rowCount; j++) {
        for (i = 0; i < columnCount; i++) {
          name = `Node_${j}_${i}`;
          nodeList.push({
            group: 'nodes',
            data: { id: name, name: name },
            position: { x: 30 + i * 70, y: 30 + j * 70 },
            style: { width: 40, height: 40, image: 'application', imageStyle: 'auto' },
          });
        }
      }

      for (j = 0; j < rowCount; j++) {
        for (i = 0; i < columnCount; i++) {
          try {
            if (i > 0) {
              linkList.push({
                group: 'edges',
                data: {
                  id: `link:${j},${i}`,
                  source: nodeList[i + j * rowCount].data.id,
                  target: nodeList[i - 1 + j * rowCount].data.id,
                },
                style: { color: '#AAAAAA', width: 1 },
              });
            }
            if (j > 0) {
              linkList.push({
                group: 'edges',
                data: {
                  id: `link:${j},${i}`,
                  source: nodeList[i + j * rowCount].data.id,
                  target: nodeList[i + (j - 1) * rowCount].data.id,
                },
                style: { color: '#AAAAAA', width: 1 },
              });
            }
          } catch (error) {}
        }
      }
      chart.network.add(nodeList.concat(linkList));
    },
  };

  function addElements() {
    message.warning({
      content: '开始构建数据...',
    });
    const beginTime = new Date();
    chartDom.current.network.removeAll();
    let i = 0,
      j = 0,
      name;
    const nodeList = [];
    const linkList = [];
    for (j = 0; j < rowCount; j++) {
      for (i = 0; i < columnCount; i++) {
        name = `Node_${j}_${i}`;
        nodeList.push({
          group: 'nodes',
          data: { id: name, name: name },
          position: { x: 30 + i * 70, y: 30 + j * 70 },
          style: { width: 40, height: 40, image: 'application', imageStyle: 'auto' },
        });
      }
    }

    for (j = 0; j < rowCount; j++) {
      for (i = 0; i < columnCount; i++) {
        try {
          if (i > 0) {
            linkList.push({
              group: 'edges',
              data: {
                id: `link:${j},${i}`,
                source: nodeList[i + j * rowCount].data.id,
                target: nodeList[i - 1 + j * rowCount].data.id,
              },
              style: { color: '#AAAAAA', width: 1 },
            });
          }
          if (j > 0) {
            linkList.push({
              group: 'edges',
              data: {
                id: `link:${j},${i}`,
                source: nodeList[i + j * rowCount].data.id,
                target: nodeList[i + (j - 1) * rowCount].data.id,
              },
              style: { color: '#AAAAAA', width: 1 },
            });
          }
        } catch (error) {}
      }
    }
    const endTime = new Date();
    message.warning({
      content: `构建数据耗时: ${endTime - beginTime}ms`,
    });
    chartDom.current.network.add(nodeList.concat(linkList));

    message.warning({
      content: `共创建${rowCount * columnCount}个节点，${
        chartDom.current.network.getElements().length - rowCount * columnCount
      } 个链路。`,
    });
  }

  // 防止无关属性变更引起图表重新初始化
  const mapRender = useMemo(() => <BasicTopo height={850} {...options} />, []);

  return (
    <>
      <Text theme="label">行数: </Text>
      <InputNumber value={rowCount} max={200} onChange={value => setRowCount(value)}></InputNumber>
      <Text theme="label">列数: </Text>
      <InputNumber value={columnCount} max={200} onChange={value => setColumnCount(value)}></InputNumber>
      <Button onClick={() => addElements()}>执行</Button>
      {mapRender}
    </>
  );
}
