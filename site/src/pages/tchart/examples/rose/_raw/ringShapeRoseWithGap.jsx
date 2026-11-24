import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
    chartType: 'pie',
    theme: 'tvision',
    options: {
               title: {
                 text: '新冠疫情全球形势',
                 show: true
               },
               series: [
                 {
                   name: '新冠疫情全球形势',
                   type: 'pie',
                   radius: ['50%', '90%'],
                   roseType: 'area',
                   itemStyle: {
                     borderWidth: 1,
                     borderColor: '#fff'
                   },
                   data: [
                     {
                       name: '美国',
                       value: 245786
                     },
                     {
                       name: '西班牙',
                       value: 222163
                     },
                     {
                       name: '意大利',
                       value: 201435
                     },
                     {
                       name: '法国',
                       value: 185511
                     },
                     {
                       name: '英国',
                       value: 161355
                     },
                     {
                       name: '德国',
                       value: 139512
                     },
                     {
                       name: '土耳其',
                       value: 114633
                     },
                     {
                       name: '俄国',
                       value: 93538
                     },
                     {
                       name: '伊朗',
                       value: 75584
                     },
                     {
                       name: '中国',
                       value: 44539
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