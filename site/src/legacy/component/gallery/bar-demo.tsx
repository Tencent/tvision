import React, { useRef, useState } from 'react';
import { BasicBar } from 'tvision-charts-component';


export default function BarDemo() {
  const [options] = useState({
    tooltip: {
      trigger: 'axis',
      axisPointer: {            // 坐标轴指示器，坐标轴触发有效
        type: 'shadow',        // 默认为直线，可选为：'line' | 'shadow'
        shadowStyle: {
          color: '#e5e5e5',
        },
      },
      itemSelect: true,
    },
    yAxis: {
      type: 'value',
    },
    xAxis: {
      type: 'category',
      data: ['0:00', '1:00', '2:00', '3:00', '4:00', '5:00', '6:00', '7:00', '8:00', '9:00'],
    },
    dataSource: [
      {
        name: '日志数量',
        type: 'bar',

        data: [60, 80, 90, 10, 110, 260, 50, 200, 10, 150],
      },

    ],
  });

  const [visible, setVisible] = useState(false);
  const chartRef = useRef<any>(undefined);

  return (<div style={{ width: '100%' }}>
    <div><input type="button" value="ok" onClick={() => {
      setVisible(old => !old);
      setTimeout(() => {
        chartRef.current.onresizeAction();
      }, 100);
    }} /></div>
    <div style={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
      <div style={{ flexGrow: 1, width: 500 }}>
        <BasicBar   {...options} height={500} chartRef={(ref) => {
          chartRef.current = ref;
          (window as any).aa = ref;
        }} />
      </div>
      {visible && (<div style={{ flexGrow: 1, width: 500 }}>kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk11111111122222</div>)}
    </div>
  </div>);
}
