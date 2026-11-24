import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'pie',
    theme: 'tvision',
    options: {
               title: {
                 show: true,
                 text: '各国咖啡产量',
                 x: 'center',
                 y: 'center',
                 textStyle: {
                   fontSize: 20,
                   color: 'rgba(0, 0, 0, 0.9)'
                 }
               },
               series: [
                 {
                   name: '各国咖啡产量',
                   type: 'pie',
                   radius: ['70%', '90%'],
                   data: [
                     {
                       name: '巴西',
                       value: 36.8
                     },
                     {
                       name: '其他',
                       value: 24
                     },
                     {
                       name: '越南',
                       value: 16.2
                     },
                     {
                       name: '哥伦比亚',
                       value: 10.3
                     },
                     {
                       name: '印度尼西亚',
                       value: 6.5
                     },
                     {
                       name: '埃塞俄比亚',
                       value: 6.2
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