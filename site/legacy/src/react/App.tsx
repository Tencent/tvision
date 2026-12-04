import React from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends React.Component {
  state = {
    // 折线
    chartType: 'line',
    // 主题名称
    theme: 'tvision',
    options: {
      // x轴配置
      xAxis: {
        type: 'category',
        data: ['0:00', '1:00', '2:00', '3:00', '4:00', '5:00', '6:00', '7:00', '8:00', '9:00', '10:00', '11:00', '12:00'],
      },
      // y轴配置
      yAxis: {
        axisLabel: { inside: false },
      },
      series: [
        {
          data: [820, 932, 901, 934, 600, 500, 700, 900, 1330, 1320, 1200, 1300, 1100],
          type: 'line',
        },
      ],
    },
  };
  toggleArea() {
    // 修改area配置
    const copyOption = {
      ...this.state.options,
    };
    // @ts-ignore
    if (copyOption.series[0].areaStyle) {
      // @ts-ignore
      delete copyOption.series[0].areaStyle;
    } else {
      // @ts-ignore
      copyOption.series[0].areaStyle = {
        opacity: 0.15,
      };
    }
    this.setState({
      options: copyOption,
    });
  }
  toggleType() {
    // 修改图元类型
    const copyOption = {
      ...this.state.options,
    };
    const isLine = this.state.chartType === 'line';
    // 折线与柱状图来回切换
    copyOption.series[0].type = isLine ? 'bar' : 'line';
    this.setState({
      chartType: isLine ? 'bar' : 'line',
      options: copyOption,
    });
  }
  toggleTheme() {
    // 切换主题
    const newTheme = /dark$/.test(this.state.theme) ? 'tvision' : 'tvision.dark';
    this.setState({
      theme: newTheme,
    });
  }
  render() {
    return (
      <div className="App">
        <div style={{
          width: 800,
          height: 500,
          background: this.state.theme === 'tvision' ? '#fff' : '#242424',
        }}>
          <TvisionTcharts
            chartType={this.state.chartType}
            // @ts-ignore
            options={this.state.options}
            theme={this.state.theme}
            onChartReady={(...args) => console.log('ready', args)}
            onChartDestroyed={(...args) => console.log('destroyed', args)}
            onChartUpdated={(...args) => console.log('updated', args)}
          />
        </div>
        <p>
          <button onClick={() => this.toggleArea()}>折线图/面积图切换</button>
        </p>
        <p>
          <button onClick={() => this.toggleType()}>折线图/柱状图切换</button>
        </p>
        <p>
          <button onClick={() => this.toggleTheme()}>深浅模式切换</button>
        </p>
      </div>
    );
  }
}

export default App;
