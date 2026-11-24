import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'bar',
    theme: 'tvision',
    options: {
               title: {
                 text: 'A股各行业涨幅',
                 show: true
               },
               xAxis: {
                 boundaryGap: true,
                 axisLabel: {
                   inside: false
                 },
                 type: 'category',
                 data: ['计算机', '传媒', '建筑材料', '电子', '综合', '煤炭'],
                 axisTick: {
                   alignWithLabel: true
                 }
               },
               yAxis: {
                 type: 'value',
                 axisLabel: {
                   formatter: (value) => `${value}%`
                 }
               },
               series: [
                 {
                   name: '涨幅',
                   type: 'bar',
                   data: [-24.37, -25.98, -27.23, -35.89, 11.65, 12.32]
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