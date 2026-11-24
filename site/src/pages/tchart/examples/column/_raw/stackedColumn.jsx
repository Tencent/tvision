import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'bar',
    theme: 'tvision',
    options: {
               title: {
                 text: '最近7天睡眠质量趋势图',
                 show: true
               },
               xAxis: {
                 data: ['day1', 'day2', 'day3', 'day4', 'day5', 'day6', 'day7']
               },
               yAxis: {
                 type: 'value'
               },
               series: [
                 {
                   name: '深睡',
                   type: 'bar',
                   data: [110, 130, 100, 115, 95, 98, 97],
                   stack: 'a',
                   itemStyle: {
                     barBorderWidth: 0.5,
                     barBorderColor: '#fff'
                   }
                 },
                 {
                   name: '潜睡',
                   type: 'bar',
                   data: [263, 298, 310, 360, 410, 398, 956],
                   stack: 'a',
                   itemStyle: {
                     barBorderWidth: 0.5,
                     barBorderColor: '#fff'
                   }
                 },
                 {
                   name: '清醒',
                   type: 'bar',
                   data: [120, 100, 90, 150, 170, 200, 130],
                   stack: 'a',
                   itemStyle: {
                     barBorderWidth: 0.5,
                     barBorderColor: '#fff'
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