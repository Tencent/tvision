import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'line',
    theme: 'tvision',
    options: {
               title: {
                 show: true,
                 text: '内存使用率'
               },
               xAxis: {
                 type: 'category',
                 boundaryGap: false,
                 data: ['0:00', '2:00', '4:00', '6:00', '8:00', '10:00', '12:00', '14:00']
               },
               yAxis: {
                 type: 'value',
                 axisLabel: {
                   formatter: (value) => `${value}%`
                 }
               },
               series: [
                 {
                   name: '服务器',
                   type: 'line',
                   showType: ['line'],
                   data: [40, 26, 71, 43, 38, 32, 92, 35]
                 }
               ],
               markLine: {
                 silent: true,
                 symbol: ['triangle'],
                 lineStyle: {
                   normal: {
                     color: '#e54545',
                     width: 1,
                     type: 'dashed',
                     opacity: 0.8
                   }
                 },
                 data: [
                   {
                     yAxis: 56.5
                   }
                 ],
                 label: {
                   show: false
                 }
               }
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