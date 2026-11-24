import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'funnel',
    theme: 'tvision',
    options: {
               title: {
                 text: '展厅销售分析',
                 show: true
               },
               series: [
                 {
                   name: '展厅销售分析',
                   type: 'funnel',
                   min: 11253,
                   max: 100000,
                   minSize: '7%',
                   gap: -4,
                   data: [
                     {
                       name: '展厅自然进店量',
                       value: 100000
                     },
                     {
                       name: '留档量',
                       value: 42561
                     },
                     {
                       name: '成交量',
                       value: 11253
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