import React from 'react';
import { BasicPie } from 'tvision-charts-component';

export default function LabelPic() {
  const options = {
    dataSource: [
      {
        name: '工具统计',
        radius: ['80%'],
        type: 'pie',
        data: [
          { value: 100, name: '内置编排工具' },
          { value: 100, name: '自定义编排工具' },
          { value: 234, name: '内置公共工具' },
          { value: 235, name: '自定义公共工具' },
          { value: 1540, name: '自定义私有工具' },
        ],
      },
    ],
  };
  return (
    <>
      <div>带标签饼图</div>
      <BasicPie height={500} {...options} />
    </>
  );
}
