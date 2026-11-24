import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'line',
    theme: 'tvision',
    options: {
               title: {
                 text: '热门城市一年降雨量趋势对比',
                 show: true
               },
               xAxis: {
                 boundaryGap: false,
                 data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
               },
               yAxis: {
                 type: 'value'
               },
               series: [
                 {
                   name: '北京',
                   type: 'line',
                   data: [510, 530, 355, 310, 420, 200, 510, 490, 520, 310, 312, 438]
                 },
                 {
                   name: '广东',
                   type: 'line',
                   data: [520, 1120, 688, 821, 500, 490, 1100, 1030, 1300, 632, 1400, 677]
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