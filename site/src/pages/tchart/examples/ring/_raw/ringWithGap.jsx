import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'pie',
    theme: 'tvision',
    options: {
               title: {
                 text: '中国直播电商行业市场份额占比',
                 show: true
               },
               series: [
                 {
                   name: '中国直播电商行业市场份额占比',
                   type: 'pie',
                   itemStyle: {
                     borderWidth: 1,
                     borderColor: '#fff'
                   },
                   radius: ['70%', '90%'],
                   data: [
                     {
                       name: '平台A',
                       value: 39.5
                     },
                     {
                       name: '平台B',
                       value: 30.6
                     },
                     {
                       name: '平台C',
                       value: 29.6
                     },
                     {
                       name: '其他',
                       value: 10.3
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