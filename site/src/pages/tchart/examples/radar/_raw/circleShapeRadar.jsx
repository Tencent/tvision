import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'radar',
    theme: 'tvision',
    options: {
               title: {
                 text: '互联网大厂求职分析',
                 show: true
               },
               radar: {
                 shape: 'circle',
                 indicator: [
                   {
                     name: '推荐度',
                     max: 100
                   },
                   {
                     name: '面试难度',
                     max: 100
                   },
                   {
                     name: '前景看好',
                     max: 100
                   },
                   {
                     name: 'CEO/董事长认可度',
                     max: 100
                   }
                 ]
               },
               series: [
                 {
                   name: '互联网大厂求职分析',
                   type: 'radar',
                   data: [
                     {
                       value: [100, 100, 100, 100],
                       name: '腾讯'
                     },
                     {
                       value: [30, 100, 30, 65],
                       name: '百度'
                     },
                     {
                       value: [85, 30, 55, 80],
                       name: '阿里巴巴'
                     },
                     {
                       value: [92, 92, 92, 92],
                       name: '整体水平'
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