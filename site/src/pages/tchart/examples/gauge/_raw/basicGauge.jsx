import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'gauge',
    theme: 'tvision',
    options: {
               title: {
                 text: '注册人数目标',
                 show: true
               },
               series: [
                 {
                   name: '注册人数目标',
                   type: 'gauge',
                   min: 0,
                   max: 100,
                   detail: {
                     show: true,
                     unit: '%'
                   },
                   data: [
                     {
                       name: '注册用户',
                       value: 7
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