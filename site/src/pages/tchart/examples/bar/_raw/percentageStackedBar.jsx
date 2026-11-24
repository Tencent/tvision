import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'bar',
    theme: 'tvision',
    options: {
               title: {
                 text: '不同群体的产品使用占比',
                 show: true
               },
               xAxis: [
                 {
                   type: 'value',
                   axisLine: {
                     show: false
                   },
                   axisLabel: {
                     show: true,
                     formatter: (value) => `${value}%`
                   },
                   axisTick: {
                     show: false
                   },
                   splitLine: {
                     show: true
                   }
                 }
               ],
               yAxis: {
                 type: 'category',
                 axisLine: {
                   show: true
                 },
                 axisTick: {
                   show: true
                 },
                 splitLine: {
                   show: false
                 },
                 data: ['其他', '无业者', '个体户', '农民', '蓝领', '白领', '体制内', '学生']
               },
               series: [
                 {
                   name: '产品A',
                   type: 'bar',
                   data: [46.38, 44.5, 43.44, 46.26, 44.83, 46.38, 44.5, 43.44],
                   stack: 'a',
                   itemStyle: {
                     barBorderWidth: 0.5,
                     barBorderColor: '#fff'
                   }
                 },
                 {
                   name: '产品B',
                   type: 'bar',
                   data: [31.88, 24.4, 27.56, 32.41, 33.33, 31.88, 24.4, 27.56],
                   stack: 'a',
                   itemStyle: {
                     barBorderWidth: 0.5,
                     barBorderColor: '#fff'
                   }
                 },
                 {
                   name: '产品C',
                   type: 'bar',
                   data: [21.74, 31.1, 29, 21.33, 21.84, 21.74, 31.1, 29],
                   stack: 'a',
                   itemStyle: {
                     barBorderWidth: 0.5,
                     barBorderColor: '#fff'
                   }
                 }
               ]
             },
  };
  render() {
    return (
      <div style={{
        width: 800,
        height: 500,
      }}>
        <TvisionTcharts
          chartType={this.state.chartType}
          options={this.state.options}
          theme={this.state.theme}
        />
      </div>
    );
  }
}

export default App;