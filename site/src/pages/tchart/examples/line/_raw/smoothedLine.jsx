import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'line',
    theme: 'tvision',
    options: {
               title: {
                 text: '某书店网销书籍趋势',
                 show: true
               },
               xAxis: {
                 boundaryGap: false,
                 data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月']
               },
               yAxis: {
                 type: 'value'
               },
               series: [
                 {
                   name: '销量',
                   type: 'line',
                   smooth: true,
                   data: [422, 856, 616, 799, 774, 1125, 852, 963, 863, 921]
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