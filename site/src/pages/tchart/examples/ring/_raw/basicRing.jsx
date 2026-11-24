import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'pie',
    theme: 'tvision',
    options: {
               title: {
                 text: '垃圾分类占比',
                 show: true
               },
               series: [
                 {
                   name: '垃圾分类占比',
                   type: 'pie',
                   radius: ['70%', '90%'],
                   data: [
                     {
                       name: '纸类',
                       value: 34
                     },
                     {
                       name: '塑料',
                       value: 21
                     },
                     {
                       name: '包装盒',
                       value: 17
                     },
                     {
                       name: '织物',
                       value: 15
                     },
                     {
                       name: '金属',
                       value: 8
                     },
                     {
                       name: '书本',
                       value: 5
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