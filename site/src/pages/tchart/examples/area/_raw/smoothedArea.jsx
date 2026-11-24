import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'line',
    theme: 'tvision',
    options: {
               title: {
                 text: '某游戏app未成年用户使用总时长趋势',
                 show: true
               },
               xAxis: {
                 type: 'category',
                 boundaryGap: false,
                 data: ['2022-11', '2022-12', '2023-01', '2023-02', '2023-03', '2023-04']
               },
               yAxis: {
                 axisLabel: {
                   inside: false
                 }
               },
               series: [
                 {
                   data: [15.3, 16.4, 17.2, 18.6, 18.3, 18.5],
                   type: 'line',
                   name: '时长',
                   smooth: true,
                   areaStyle: {}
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