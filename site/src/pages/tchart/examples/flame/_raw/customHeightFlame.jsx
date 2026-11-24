import { Component } from 'react';
import TvisionTcharts from 'tvision-charts-react';

class App extends Component {
  state = {
    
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
                   itemStyle: {
                     height: 40
                   },
                   data: {
                     name: 'root',
                     value: 221,
                     children: [
                       {
                         name: 'unix`sys_syscall',
                         value: 30,
                         children: [
                           {
                             name: 'genunix`syscall_mstate',
                             value: 10
                           },
                           {
                             name: 'genunix`segkp_release_internal',
                             value: 2
                           },
                           {
                             name: 'genunix`schedctl_freepage',
                             value: 12,
                             children: [
                               {
                                 name: 'genunix`pvn_plist_init',
                                 value: 2,
                                 children: [
                                   {
                                     name: 'unix`page_lookup',
                                     value: 1
                                   }
                                 ]
                               }
                             ]
                           }
                         ]
                       },
                       {
                         children: [
                           {
                             children: [
                               {
                                 children: [
                                   {
                                     name: 'Threads::destroy_vm()',
                                     value: 121
                                   }
                                 ],
                                 name: 'jni_DestroyJavaVM',
                                 value: 121
                               }
                             ],
                             name: 'JavaMain',
                             value: 121
                           }
                         ],
                         name: 'start_thread',
                         value: 121
                       },
                       {
                         name: 'unix`page_lookup_create',
                         value: 70
                       }
                     ]
                   }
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