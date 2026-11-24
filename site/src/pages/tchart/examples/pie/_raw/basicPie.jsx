import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'pie',
    theme: 'tvision',
    options: {
               title: {
                 text: '中国茶叶产量结构占比情况（单位：%）',
                 show: true
               },
               series: [
                 {
                   name: '中国茶叶产量结构占比情况（单位：%）',
                   type: 'pie',
                   radius: [0, '90%'],
                   data: [
                     {
                       name: '绿茶',
                       value: 62.18
                     },
                     {
                       name: '黑茶',
                       value: 14.3
                     },
                     {
                       name: '红茶',
                       value: 11.6
                     },
                     {
                       name: '乌龙茶',
                       value: 9.45
                     },
                     {
                       name: '白茶',
                       value: 1.82
                     },
                     {
                       name: '黄茶',
                       value: 0.56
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