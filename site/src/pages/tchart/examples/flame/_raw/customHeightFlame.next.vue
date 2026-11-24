<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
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
                    });
const theme = ref('tvision');
const chartType = ref('flame');

</script>

<template>
  <tvision-charts  class="chart"
    :chartType="chartType"
    :options="options"
    :theme="theme"
    />
</template>

<style scoped>
.chart {
  width: 800px;
  height: 500px;
}
</style>