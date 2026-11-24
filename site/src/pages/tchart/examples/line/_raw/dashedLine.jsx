import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'line',
    theme: 'tvision',
    options: {
               title: {
                 text: '用户激活数据',
                 show: true
               },
               xAxis: {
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
                   name: '实际',
                   type: 'line',
                   data: [19888, 31333, 32333, 22222, 41111, 43333, 35666, 45555]
                 },
                 {
                   name: '预测',
                   type: 'line',
                   data: [16888, 21111, 21111, 25555, 66369, 68000, 72000, 95000],
                   lineStyle: {
                     type: 'dotted'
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