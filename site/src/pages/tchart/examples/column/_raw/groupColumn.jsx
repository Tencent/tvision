import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'bar',
    theme: 'tvision',
    options: {
               title: {
                 text: '全国卫生支出重点三项历年变化',
                 show: true
               },
               xAxis: {
                 data: ['2018', '2019', '2020', '2021', '2022']
               },
               yAxis: {
                 type: 'value',
                 axisLabel: {
                   formatter: (value) => `${value}亿`
                 }
               },
               series: [
                 {
                   name: '基层医疗卫生机构',
                   type: 'bar',
                   barWidth: '60%',
                   data: [1366, 1520, 1630, 1523, 1456]
                 },
                 {
                   name: '公共卫生',
                   type: 'bar',
                   barWidth: '60%',
                   data: [2323, 2156, 3798, 3512, 3216]
                 },
                 {
                   name: '公立医院',
                   type: 'bar',
                   barWidth: '60%',
                   data: [2165, 3673, 2846, 2514, 2413]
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