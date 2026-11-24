import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'line',
    theme: 'tvision',
    options: {
               title: {
                 text: '中国人口出生情况走势图',
                 show: true
               },
               xAxis: {
                 type: 'category',
                 boundaryGap: false,
                 data: ['1950', '1960', '1970', '1980', '1990', '2000', '2010', '2020']
               },
               yAxis: {
                 axisLabel: {
                   inside: false,
                   formatter: function formatter(value) {
                                 return value ? `${value}亿` : value;
                             }
                 }
               },
               series: [
                 {
                   data: [1395, 1685, 2125, 2645, 3210, 3715, 4158, 4566],
                   type: 'line',
                   name: '出生人口',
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