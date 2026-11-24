import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'funnel',
    theme: 'tvision',
    options: {
               title: {
                 text: 'HR招聘数据分析',
                 show: true
               },
               series: [
                 {
                   name: 'HR招聘数据分析',
                   type: 'funnel',
                   min: 0,
                   max: 1500,
                   gap: -4,
                   data: [
                     {
                       name: '简历数量',
                       value: 1500
                     },
                     {
                       name: '建立筛选',
                       value: 1200
                     },
                     {
                       name: '初试人数',
                       value: 800
                     },
                     {
                       name: '复试人数',
                       value: 600
                     },
                     {
                       name: '录用人数',
                       value: 300
                     },
                     {
                       name: '入职人数',
                       value: 100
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