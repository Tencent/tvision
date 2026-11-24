import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'liquidFill',
    theme: 'tvision',
    options: {
               title: {
                 text: '内容种草对用户行为影响力',
                 show: true
               },
               series: [
                 {
                   name: '内容种草对用户行为影响力',
                   type: 'liquidFill',
                   data: [0.6532]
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