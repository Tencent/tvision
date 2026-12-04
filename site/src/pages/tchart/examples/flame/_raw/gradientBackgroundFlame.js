import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('flame', chartDom);

const options = {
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
                }

fetch('/data/flame-1.json')
  .then(rsp => {
    if (rsp.ok) {
      return rsp.json();
    }
  })
  .then((jsonData) => {
    if (jsonData) {
      const { data } = jsonData;
      const handleSeriesItem = (s, index = 0) => {
        if (data[index]) {
          s.data = data[index];
        }
      };
      if (Array.isArray(options.series)) {
        options.series.forEach(handleSeriesItem);
        options.series = options.series.filter((s) => s.data);
      } else {
        handleSeriesItem(options.series);
      }
      chart.setOption(options);
    }
  });

