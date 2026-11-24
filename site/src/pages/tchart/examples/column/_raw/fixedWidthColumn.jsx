import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'bar',
    theme: 'tvision',
    options: {
               title: {
                 text: '2022年中国GDP top10',
                 show: true
               },
               xAxis: {
                 type: 'category',
                 data: ['广东', '江苏', '山东', '浙江', '河南', '四川', '湖北', '福建', '湖南', '安徽']
               },
               yAxis: {
                 type: 'value'
               },
               series: [
                 {
                   name: 'GDP（亿元）',
                   type: 'bar',
                   barWidth: 10,
                   data: [129118.58, 122875.6, 87435, 77715, 61345.05, 56749.8, 53734.92, 53109.85, 48670.37, 45045]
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