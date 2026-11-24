import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'pie',
    theme: 'tvision',
    options: {
               title: {
                 text: '2021我国粮食产量细分结构对比',
                 show: true
               },
               series: [
                 {
                   name: '2021我国粮食产量细分结构对比',
                   type: 'pie',
                   radius: [0, '90%'],
                   itemStyle: {
                     borderWidth: 1,
                     borderColor: '#fff'
                   },
                   data: [
                     {
                       name: '玉米',
                       value: 42.53
                     },
                     {
                       name: '稻谷',
                       value: 29.68
                     },
                     {
                       name: '小麦',
                       value: 20.39
                     },
                     {
                       name: '薯类',
                       value: 4.52
                     },
                     {
                       name: '豆类',
                       value: 2.88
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