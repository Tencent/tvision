import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'bar',
    theme: 'tvision',
    options: {
               title: {
                 text: '手机营销方式关注度',
                 show: true
               },
               xAxis: {
                 type: 'category',
                 data: ['明星代言', '推出特色功能', '微博活动', '产品风格定义', '饥饿营销', '品牌合作', '公益活动', '产品分期购买', '价格战', '礼品赠送']
               },
               yAxis: {
                 type: 'value'
               },
               series: [
                 {
                   name: '关注度',
                   type: 'bar',
                   color: ['#0052D9', '#0052D9', '#0052D9', '#F54E4E', '#0052D9', '#0052D9', '#0052D9', '#0052D9', '#0052D9', '#0052D9'],
                   data: [83.26, 76.23, 61.45, 58.32, 50.46, 52.14, 48.67, 46.23, 42.08, 41.23]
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