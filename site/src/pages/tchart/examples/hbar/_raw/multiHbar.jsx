import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'HBar',
    theme: 'tvision',
    options: {
               title: {
                 text: 'CPU监控',
                 show: true
               },
               xAxis: {
                 type: 'value',
                 unit: 'GB'
               },
               yAxis: {
                 type: 'category',
                 data: ['ins-demo812', 'ins-demo813', 'ins-demo814']
               },
               series: [
                 {
                   name: 'CPU利用率1',
                   names: ['A', 'B', 'C'],
                   type: 'HBar',
                   data: [3.766, 10, 20],
                   maxData: [40, 50, 50]
                 },
                 {
                   name: 'CPU利用率2',
                   names: ['D'],
                   type: 'HBar',
                   data: [4.883],
                   maxData: [30]
                 },
                 {
                   name: 'CPU利用率3',
                   names: ['E', 'F'],
                   type: 'HBar',
                   data: [3.11, 6.43],
                   maxData: [20, 60]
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