import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'gauge',
    theme: 'tvision',
    options: {
               title: {
                 text: '收入目标达成率',
                 show: true
               },
               series: [
                 {
                   name: '收入目标达成率',
                   type: 'gauge',
                   min: 0,
                   max: 150,
                   thresholds: [75],
                   axisLine: {
                     lineStyle: {
                       color: ['#2BA471', '#D54941']
                     }
                   },
                   detail: {
                     show: true,
                     unit: '%'
                   },
                   data: [
                     {
                       name: '收入目标达成率',
                       value: 16
                     }
                   ]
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