import React from 'react';
import { BasicPie } from 'tvision-charts-component';

export default function SpacePic() {
  const options = {
    dataSource: [
      {
        name: 'CPU利用率',
        label: {
          layout: 'inner',
          formatters: {
            normal: () => {},
            hover: () => {},
          },
        },
        radius: ['80%'],
        type: 'pie',
        itemStyle: { borderWidth: 3, borderColor: 'white' },
        data: [
          {
            name: '(上周)CPU利用率',
            value: 9.816,
          },
          {
            name: '(当前)CPU利用率',
            value: 6.7,
          },
          {
            name: '(昨天)CPU利用率',
            value: 9.516,
          },
        ],
      },
    ],
  };

  return (
    <>
      <div>带间隔饼图</div>
      <BasicPie height={500} {...options} />
    </>
  );
}
