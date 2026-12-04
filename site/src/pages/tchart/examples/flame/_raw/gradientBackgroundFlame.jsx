import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    dataLoaded: false,
    chartType: 'flame',
    theme: 'tvision',
    options: {
               title: {
                 show: true,
                 text: '代码执行耗时分析'
               },
               series: [
                 {
                   name: '火焰图',
                   type: 'flame',
                   backgroundStyle: {
                     show: true,
                     startColor: '#FFF5E4',
                     stopColor: '#fff'
                   }
                 }
               ]
             },
  };
  componentDidMount () {
    fetch('/data/flame-1.json')
      .then(rsp => {
        if (rsp.ok) {
          return rsp.json();
        }
      })
      .then((jsonData) => {
        if (jsonData) {
          const { data } = jsonData;
          const newOptions = { ...this.state.options };
          const handleSeriesItem = (s, index = 0) => {
            if (data[index]) {
              s.data = data[index];
            }
          };
          if (Array.isArray(newOptions.series)) {
            newOptions.series.forEach(handleSeriesItem);
            newOptions.series = newOptions.series.filter(s => s.data);
          } else {
            handleSeriesItem(newOptions.series);
          }
          this.setState({
            dataLoaded: true,
            chartType: this.state.chartType,
            theme: this.state.theme,
            options: newOptions,
          });
        }
      })
  }
  render() {
    return (
      <div style={{
        width: 800,
        height: 500,
      }}>
        {
          this.state.dataLoaded
            ? <TvisionTcharts
              chartType={this.state.chartType}
              options={this.state.options}
              theme={this.state.theme}
            />
            : null
        }
      </div>
    );
  }
}

export default App;