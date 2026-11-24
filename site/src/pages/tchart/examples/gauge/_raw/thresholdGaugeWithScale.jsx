import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'gauge',
    theme: 'tvision',
    options: {
               title: {
                 text: '财务年营业利润率',
                 show: true
               },
               series: [
                 {
                   name: '年营业利润率',
                   type: 'gauge',
                   min: 0,
                   max: 100,
                   thresholds: [25, 50, 75],
                   axisLine: {
                     lineStyle: {
                       color: ['#0052D9', '#2BA471', '#E37318', '#D54941']
                     }
                   },
                   axisLabel: {
                     show: true
                   },
                   detail: {
                     show: true,
                     unit: '%'
                   },
                   data: [
                     {
                       name: '年营业利润率',
                       value: 80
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