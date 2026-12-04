import React, { useState } from 'react';
import { BasicSankey } from 'tvision-charts-component';


function getOption() {
  const series =  [{
    type: 'sankey',
    layout: 'none',
    emphasis: {
      focus: 'adjacency',
    },
    data: [{
      name: 'a',
    }, {
      name: 'b',
    }, {
      name: 'a1',
    }, {
      name: 'a2',
    }, {
      name: 'b1',
    }, {
      name: 'c',
    }],
    links: [{
      source: 'a',
      target: 'a1',
      value: 5,
    }, {
      source: 'a',
      target: 'a2',
      value: 3,
    }, {
      source: 'b',
      target: 'b1',
      value: 8,
    }, {
      source: 'a',
      target: 'b1',
      value: 3,
    }, {
      source: 'b1',
      target: 'a1',
      value: 1,
    }, {
      source: 'b1',
      target: 'c',
      value: 2,
    }],
  }];
  const option = {
    title: {
      show: true,
      text: '桑基图',
    },
    legend: {
      show: false,
    },
    dataSource: series,
  };


  return option;
}


export function SankeyDemo() {
  const [option] = useState(getOption());
  return <div>
    <BasicSankey height="400px" {...option} chartRef={(ref) => {
      (window as any).chartSankey = ref;
    }} />
  </div>;
}
