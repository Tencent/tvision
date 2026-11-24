import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'line',
    theme: 'tvision',
    options: {
               xAxis: {
                 type: 'category',
                 boundaryGap: false,
                 data: ['2017', '2018', '2019', '2020', '2021', '2022']
               },
               yAxis: {
                 axisLabel: {
                   inside: false
                 }
               },
               title: {
                 show: true,
                 text: '2017-2022机器人、传感器市场规模'
               },
               series: [
                 {
                   data: [448, 532, 942, 813, 921, 1122],
                   type: 'line',
                   name: '机器人',
                   areaStyle: {}
                 },
                 {
                   data: [428, 898, 862, 1103, 997, 1022],
                   type: 'line',
                   name: '传感器',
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