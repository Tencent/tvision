import React from 'react';
import { Chart as TCharts } from 'tvision-charts';
import { BasicMap } from 'tvision-charts-component';
import ChinaMapJson from 'legacy-demo-data:china_map_geojson.202007211628.json';
TCharts.registerMap('chinaNodeLink', ChinaMapJson);

export default function ChinaMapEx() {
  const options = {
    grid: { left: 0, right: 0, bottom: 0, top: 0, containLabel: true },
    showSouthChinaSea: true,
    tooltip: {
      trigger: 'item',
      formatter: items => (items[0] ? `<div>${items[0].name}<div><div>人数: ${items[0].value}<div>` : ''),
    },
    legend: {
      show: false,
    },
    visualMap: {
      top: 50,
      right: 10,
      pieces: [{
        gt: 0,
        lte: 200,
        label: '<200',
        color: '#00A870',
      }, {
        gt: 200,
        lte: 400,
        label: '<400',
        color: '#ED7B2F',
      }, {
        gt: 400,
        lte: 500,
        label: '<500',
        color: '#E34D59',
      }],
    },
    dataSource: [
      {
        name: '中国地图热力图',
        type: 'map',
        mapType: 'chinaNodeLink', // 自定义扩展图表类型
        label: {
          show: false,
        },
        links: [
          { source: 's', target: 'd',color: 'green' },
          { source: 's', target: 'c',color: 'green' },
          { source: 's', target: 'k' ,color: 'green'},
      ],
      nodes: [
          {
              value: 300,
              id: 'k', // 必填
              text: '深圳', //label， 可选
              textStyle: { //label的样式， 可选
                  fontSize: '14px',
                  color: 'blue',
              },
              // x: 200,
              // y: 200,
              color: 'yellow', //节点的颜色，可选
              longitude: 114.114861, //position，必选， 要么xy，要么经度纬度
              latitude: 22.285139,
              symbolSize: 15 //节点的大小 可选，可以是数字，可以是返回数字的function
          },
          {
              value: 300,
              id: 's', // 必填
              text: '北京', //label， 可选
              textStyle: { //label的样式， 可选
                  fontSize: '12px',
                  color: 'blue',
              },
              longitude: 117,
              latitude: 40, 
              color: 'yellow', //节点的颜色，可选
              symbolSize: 15 //节点的大小 可选，可以是数字，可以是返回数字的function
          },
          {
            value: 300,
            id: 'c', // 必填
            text: '拉萨', //label， 可选
            textStyle: { //label的样式， 可选
                fontSize: '12px',
                color: 'blue',
            },
            longitude: 92.06,
            latitude: 29.36, 
            color: 'yellow', //节点的颜色，可选
            symbolSize: 15 //节点的大小 可选，可以是数字，可以是返回数字的function
        },
        {
          value: 300,
          id: 'd', // 必填
          text: '拉尔滨', //label， 可选
          textStyle: { //label的样式， 可选
              fontSize: '12px',
              color: 'blue',
          },
          longitude: 128,
          latitude: 46, 
          color: 'yellow', //节点的颜色，可选
          symbolSize: 15 //节点的大小 可选，可以是数字，可以是返回数字的function
      }
      ],
      // nodes: [
      //     {
      //         value: 3000,
      //         id: 'k', // 必填
      //         text: '北京', //label， 可选
      //         textStyle: { //label的样式， 可选
      //             fontSize: '12px',
      //             color: 'green',
      //         },
      //         // x: 200,
      //         // y: 200,
      //         color: 'red', //节点的颜色，可选
      //         longitude: 39.9, //position，必选， 要么xy，要么经度纬度
      //         latitude: 116.3,
      //         symbolSize: 10 //节点的大小 可选，可以是数字，可以是返回数字的function
      //     },
      //     {
      //         value: 4000,
      //         id: 's', // 必填
      //         text: '深圳', //label， 可选
      //         textStyle: { //label的样式， 可选
      //             fontSize: '14px',
      //             color: 'red',
      //         },
      //         longitude: 22.27, //position，必选， 要么xy，要么经度纬度
      //         latitude: 114, 
      //         color: '深圳', //节点的颜色，可选
      //         symbolSize: 20 //节点的大小 可选，可以是数字，可以是返回数字的function
      //     }
      //  ],
        data: [
          { name: '南海诸岛', value: 0 },
          { name: '北京市', value: Math.round(Math.random() * 500) },
          { name: '天津市', value: Math.round(Math.random() * 500) },
          { name: '河北省', value: Math.round(Math.random() * 500) },
          { name: '内蒙古自治区', value: Math.round(Math.random() * 500) },
          { name: '辽宁省', value: Math.round(Math.random() * 500) },
          { name: '吉林省', value: Math.round(Math.random() * 500) },
          { name: '黑龙江省', value: Math.round(Math.random() * 500) },
          { name: '上海市', value: Math.round(Math.random() * 500) },
          { name: '江苏省', value: Math.round(Math.random() * 500) },
          { name: '浙江省', value: Math.round(Math.random() * 500) },
          { name: '安徽省', value: Math.round(Math.random() * 500) },
          { name: '福建省', value: Math.round(Math.random() * 500) },
          { name: '江西省', value: Math.round(Math.random() * 500) },
          { name: '山东省', value: Math.round(Math.random() * 500) },
          { name: '河南省', value: Math.round(Math.random() * 500) },
          { name: '湖北省', value: Math.round(Math.random() * 500) },
          { name: '湖南省', value: Math.round(Math.random() * 500) },
          { name: '广东省', value: Math.round(Math.random() * 500) },
          { name: '广西壮族自治区', value: Math.round(Math.random() * 500) },
          // { name: '海南省', value: Math.round(Math.random() * 500) },
          // { name: '重庆市', value: Math.round(Math.random() * 500) },
          // { name: '四川省', value: Math.round(Math.random() * 500) },
          // { name: '贵州省', value: Math.round(Math.random() * 500) },
          // { name: '云南省', value: Math.round(Math.random() * 500) },
          { name: '西藏自治区', value: Math.round(Math.random() * 500) },
          // { name: '陕西省', value: Math.round(Math.random() * 500) },
          // { name: '甘肃省', value: Math.round(Math.random() * 500) },
          // { name: '青海省', value: Math.round(Math.random() * 500) },
          // { name: '宁夏回族自治区', value: Math.round(Math.random() * 500) },
          // { name: '新疆维吾尔自治区', value: Math.round(Math.random() * 500) },
          { name: '台湾省', value: Math.round(Math.random() * 500) },
          { name: '香港', value: Math.round(Math.random() * 500) },
          { name: '澳门', value: Math.round(Math.random() * 500) },
          { name: '', value: Math.round(Math.random() * 500) },
        ],
      },
    ],
  };

  return (
    <>
      <div>中国地图-带Node和link</div>
      <BasicMap width={1000} height={700} {...options} />
    </>
  );
}
