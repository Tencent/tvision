import React from 'react';
import { Chart as TCharts } from 'tvision-charts';
import { BasicMap } from 'tvision-charts-component';
import WorldMapJson from 'legacy-demo-data:world.json';
// The upstream fixture contains an empty polygon. The renderer expects every polygon to have an exterior ring.
const features = WorldMapJson.features.map(feature => {
  const { geometry } = feature;
  if (geometry.type !== 'MultiPolygon') return feature;
  return {
    ...feature,
    geometry: { ...geometry, coordinates: geometry.coordinates.filter(polygon => polygon[0]?.length) },
  };
});
TCharts.registerMap('world', { ...WorldMapJson, features });

export default function WorldMap() {
  const options = {
    grid: { left: 0, right: 0, bottom: 0, top: 0, containLabel: true },
    tooltip: {
      trigger: 'item',
      formatter: items => (items[0] ? `<div>${items[0].name}<div><div>人数: ${items[0].value}<div>` : ''),
    },
    legend: {
      show: false,
    },
    visualMap: {
      min: 0,
      max: 1000,
      text: ['High', 'Low'],
      realtime: false,
      calculable: true,
      inRange: {
        color: ['lightskyblue', 'yellow', 'orangered']
      },
    },
    dataSource: [
      {
        name: '世界地图热力图',
        type: 'map',
        mapType: 'world', // 自定义扩展图表类型
        label: {
          show: false,
        },
        itemStyle: {
          borderWidth: 1,
          borderColor: '#fff',
          // areaColor:'',
        },
        data: [
          { name: 'China', value: Math.round(Math.random() * 1000) },
          { name: 'United States', value: Math.round(Math.random() * 1000) },
        ],
      },
    ],
  };

  return (
    <>
      <div>世界地图</div>
      <BasicMap width={1000} height={800}  {...options} />
    </>
  );
}
