import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'liquidFill',
    theme: 'tvision',
    options: {
               title: {
                 text: '服务器CPU占用率',
                 show: true
               },
               series: [
                 {
                   name: '占用率',
                   type: 'liquidFill',
                   data: [
                     {
                       value: 0.2,
                       itemStyle: {
                         normal: {
                           color: '#2BA471'
                         }
                       }
                     }
                   ],
                   outline: {
                     show: true,
                     itemStyle: {
                       borderColor: '#2BA471'
                     }
                   }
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