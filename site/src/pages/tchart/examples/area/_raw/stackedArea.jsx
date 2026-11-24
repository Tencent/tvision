import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'line',
    theme: 'tvision',
    options: {
               title: {
                 text: '个人收入统计',
                 show: true
               },
               xAxis: {
                 type: 'category',
                 boundaryGap: false,
                 data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月']
               },
               yAxis: {
                 axisLabel: {
                   inside: false
                 }
               },
               series: [
                 {
                   name: '工资收入',
                   type: 'line',
                   areaStyle: {},
                   data: [3500, 3800, 4100, 3200, 10600, 15300, 20000, 22000],
                   stack: 'a'
                 },
                 {
                   name: '兼职收入',
                   type: 'line',
                   areaStyle: {},
                   data: [2100, 2600, 1600, 2300, 1800, 1500, 1700, 3000],
                   stack: 'a'
                 },
                 {
                   name: '理财收入',
                   type: 'line',
                   areaStyle: {},
                   data: [1007, 1260, 1630, 1302, 1402, 1203, 1600, 2000],
                   stack: 'a'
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