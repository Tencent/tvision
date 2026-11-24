import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'pie',
    theme: 'tvision',
    options: {
               title: {
                 show: true,
                 text: '登录用户数',
                 subtext: '81,753',
                 x: 'center',
                 y: 'center',
                 textStyle: {
                   fontSize: 12,
                   color: 'rgba(0, 0, 0, 0.6)',
                   fontWeight: 400
                 },
                 subtextStyle: {
                   fontSize: 36,
                   color: 'rgba(0, 0, 0, 0.9)',
                   fontWeight: 700
                 }
               },
               series: [
                 {
                   name: '某房地产用户行为分析',
                   type: 'pie',
                   radius: ['70%', '90%'],
                   data: [
                     {
                       name: 'IM咨询',
                       value: 38.54
                     },
                     {
                       name: '400来电',
                       value: 28.65
                     },
                     {
                       name: '楼盘订阅',
                       value: 15.23
                     },
                     {
                       name: '楼盘收藏',
                       value: 12.26
                     },
                     {
                       name: '活动报名量',
                       value: 5.32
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