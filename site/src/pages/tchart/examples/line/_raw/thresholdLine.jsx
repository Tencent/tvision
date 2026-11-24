import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'line',
    theme: 'tvision',
    options: {
               title: {
                 text: '智能监测-动态阈值 业务指标',
                 show: true
               },
               xAxis: {
                 boundaryGap: false,
                 data: ['1/1', '1/2', '1/3', '1/4', '1/5', '1/6', '1/7', '1/8', '1/9']
               },
               yAxis: [
                 {
                   threshold: {
                     upperBoundValue: [562, 543, 536, 545, 462, 495, 589, 523, 516],
                     lowerBoundValue: [425, 430, 452, 415, 398, 426, 510, 463, 432],
                     backgroundColor: 'rgba(0, 85, 217, 0.1)'
                   }
                 }
               ],
               series: [
                 {
                   name: '容量',
                   type: 'line',
                   data: [468, 462, 562, 465, 482, 465, 531, 362, 468]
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