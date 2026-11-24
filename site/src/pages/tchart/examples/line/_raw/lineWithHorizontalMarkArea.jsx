import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'line',
    theme: 'tvision',
    options: {
               title: {
                 text: '深圳地铁单日人流量分布',
                 show: true
               },
               dataZoom: [
                 {start: 0},
                 {
                   type: 'inside'
                 }
               ],
               xAxis: {
                 type: 'category',
                 boundaryGap: false,
                 data: ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00']
               },
               yAxis: {},
               series: [
                 {
                   name: '人流量',
                   type: 'line',
                   showType: ['line'],
                   data: [250, 500, 412, 310, 225, 203, 574, 412, 213]
                 }
               ],
               markArea: {
                 data: [
                   {
                     data: [
                       {
                         itemStyle: {
                           color: 'red',
                           opacity: 0.1
                         },
                         xAxis: '06:00'
                       },
                       {
                         xAxis: '10:00'
                       }
                     ]
                   },
                   {
                     data: [
                       {
                         itemStyle: {
                           color: 'red',
                           opacity: 0.1
                         },
                         xAxis: '16:00'
                       },
                       {
                         xAxis: '20:00'
                       }
                     ]
                   }
                 ]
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