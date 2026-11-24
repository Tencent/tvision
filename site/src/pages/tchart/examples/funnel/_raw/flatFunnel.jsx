import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'funnel',
    theme: 'tvision',
    options: {
               title: {
                 text: '某电商平台转化分析',
                 show: true
               },
               series: [
                 {
                   name: '某电商平台转化分析',
                   type: 'funnel',
                   min: 10.78,
                   max: 12.7,
                   minSize: '23%',
                   data: [
                     {
                       name: '进入主页',
                       value: 12.7
                     },
                     {
                       name: '进入试用',
                       value: 11.56
                     },
                     {
                       name: '生成订单',
                       value: 11.03
                     },
                     {
                       name: '完成支付',
                       value: 10.78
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