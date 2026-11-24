import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'liquidFill',
    theme: 'tvision',
    options: {
               title: {
                 text: 'CPU资源使用率',
                 show: true
               },
               series: [
                 {
                   name: 'CPU资源使用率',
                   type: 'liquidFill',
                   data: [
                     {
                       value: 0.85
                     },
                     {
                       value: 0.8
                     },
                     {
                       value: 0.73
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