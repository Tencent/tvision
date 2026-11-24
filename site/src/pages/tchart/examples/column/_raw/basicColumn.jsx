import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'bar',
    theme: 'tvision',
    options: {
               title: {
                 text: '国内新能源Top10汽车品牌销售趋势',
                 show: true
               },
               xAxis: {
                 boundaryGap: true,
                 axisLabel: {
                   inside: false
                 },
                 type: 'category',
                 data: ['比亚迪', '大众', '丰田', '本田', '长安', '吉利', '五菱汽车', '日产', '奔驰', '宝马'],
                 axisTick: {
                   alignWithLabel: true
                 }
               },
               yAxis: {
                 type: 'value'
               },
               series: [
                 {
                   name: '月销量',
                   type: 'bar',
                   data: [169337, 132160, 116895, 73456, 72241, 67175, 65513, 50093, 49412, 49340]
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