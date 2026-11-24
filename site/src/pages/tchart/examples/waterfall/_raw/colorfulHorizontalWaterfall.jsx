import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'bar',
    theme: 'tvision',
    options: {
               title: {
                 text: '请求耗时构成',
                 show: true
               },
               tooltip: {
                 formatter: (params) => {
                             if (!params[1]) {
                                 return '';
                             }
                             const tar = params[1];
                             return [
                                 tar.marker,
                                 `<span style="vertical-align:middle;">${tar.name}</span>`,
                                 `<span style="margin-left: 16px;vertical-align:middle;font-weight:700;">${tar.value}ms</span>`,
                             ].join('');
                         }
               },
               yAxis: {
                 type: 'category',
                 data: ['总耗时', '资源加载', '内容解析', '内容传输', '请求响应', 'SSL建连', 'TCP连接', 'DNS查询'],
                 axisLine: {
                   show: true
                 },
                 axisLabel: {
                   color: 'rgba(0, 0, 0, 0.6)'
                 },
                 axisTick: {
                   show: true
                 },
                 splitLine: {
                   show: false
                 }
               },
               xAxis: [
                 {
                   type: 'value',
                   axisLine: {
                     show: false
                   },
                   axisLabel: {
                     show: true,
                     color: 'rgba(0, 0, 0, 0.4)'
                   },
                   axisTick: {
                     show: false
                   },
                   splitLine: {
                     show: true
                   }
                 }
               ],
               legend: {
                 show: false
               },
               series: [
                 {
                   name: '辅助',
                   type: 'bar',
                   stack: 'a',
                   barWidth: '50%',
                   itemStyle: {
                     color: 'rgba(0,0,0,0)'
                   },
                   data: [0, 165, 145, 105, 80, 75, 40, 0]
                 },
                 {
                   name: '耗时',
                   type: 'bar',
                   stack: 'a',
                   barWidth: '50%',
                   itemStyle: {
                     barBorderColor: '#ffff',
                     color: ['#0052D9', '#029CD4', '#2BA471', '#F5BA18', '#E37318', '#D54941', '#E851B3', '#8E56DD']
                   },
                   data: [200, 35, 20, 40, 25, 5, 35, 40]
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