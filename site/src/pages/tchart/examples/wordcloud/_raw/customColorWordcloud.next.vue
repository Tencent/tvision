<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '自定义颜色的词云',
                        show: true
                      },
                      color: ['red', 'blue'],
                      series: [
                        {
                          name: '词云',
                          type: 'wordcloud',
                          data: [
                            {
                              name: '关键字-2ivsnu',
                              value: 5.843304257175211
                            },
                            {
                              name: '关键字-17depg',
                              value: 4.656834979645685
                            },
                            {
                              name: '关键字-bjanpm',
                              value: 2.620396729884169
                            },
                            {
                              name: '关键字-01ioam',
                              value: 7.7224972516401325
                            },
                            {
                              name: '关键字-t02zan',
                              value: 7.14138645974595
                            },
                            {
                              name: '关键字-fwffls',
                              value: 0.4875383085594076
                            },
                            {
                              name: '关键字-85nxki',
                              value: 9.549211143606707
                            },
                            {
                              name: '关键字-izba8q',
                              value: 6.515033930537757
                            },
                            {
                              name: '关键字-pcboca',
                              value: 9.308334536638373
                            },
                            {
                              name: '关键字-akhoxq',
                              value: 7.786635045655796
                            },
                            {
                              name: '关键字-p0l2uw',
                              value: 7.128230185482636
                            },
                            {
                              name: '关键字-mmwvaw',
                              value: 0.6458231090332316
                            },
                            {
                              name: '关键字-qc8nai',
                              value: 0.4863218906679596
                            },
                            {
                              name: '关键字-o38nc6',
                              value: 0.9465382419443042
                            },
                            {
                              name: '关键字-uox4nr',
                              value: 0.7915959704342648
                            },
                            {
                              name: '关键字-fpk4eb',
                              value: 0.23245278291324878
                            },
                            {
                              name: '关键字-9plv51',
                              value: 0.1923036315270481
                            },
                            {
                              name: '关键字-f38356',
                              value: 0.8564816030590987
                            },
                            {
                              name: '关键字-cu7f0j',
                              value: 0.8550058656150463
                            },
                            {
                              name: '关键字-saanwy',
                              value: 0.19970666315793406
                            },
                            {
                              name: '关键字-u6ew6u',
                              value: 0.6908924880004907
                            },
                            {
                              name: '关键字-gbgbcj',
                              value: 0.6531736125568977
                            },
                            {
                              name: '关键字-t1ie8k',
                              value: 0.6342657262660913
                            },
                            {
                              name: '关键字-5a73ca',
                              value: 0.8892576439218705
                            },
                            {
                              name: '关键字-ztl3sj',
                              value: 0.3677012931116517
                            },
                            {
                              name: '关键字-fycuto',
                              value: 0.9811689269785429
                            },
                            {
                              name: '关键字-dvnf9m',
                              value: 0.2966833503334785
                            },
                            {
                              name: '关键字-iwinzs',
                              value: 0.8871950975047085
                            },
                            {
                              name: '关键字-xzsqi7',
                              value: 0.08888905192151597
                            },
                            {
                              name: '关键字-jfq9ml',
                              value: 0.3103344940956807
                            },
                            {
                              name: '关键字-l4e7ag',
                              value: 0.47432677397737844
                            },
                            {
                              name: '关键字-c0tzo9',
                              value: 0.18245773618675587
                            },
                            {
                              name: '关键字-709fqi',
                              value: 0.8918907754398437
                            },
                            {
                              name: '关键字-s91fjr',
                              value: 0.06803046183910877
                            },
                            {
                              name: '关键字-8dijq4',
                              value: 0.8994999187638968
                            },
                            {
                              name: '关键字-e7alul',
                              value: 0.09026617263736503
                            },
                            {
                              name: '关键字-7opyke',
                              value: 0.10152458228898253
                            },
                            {
                              name: '关键字-cq0x1x',
                              value: 0.373252477710845
                            },
                            {
                              name: '关键字-demfhp',
                              value: 0.1692571198179833
                            },
                            {
                              name: '关键字-vh993p',
                              value: 0.3437698258500428
                            },
                            {
                              name: '关键字-wrghch',
                              value: 0.02628633948891612
                            },
                            {
                              name: '关键字-z20bx8',
                              value: 0.407439791127743
                            },
                            {
                              name: '关键字-67qksn',
                              value: 0.36225194133204863
                            },
                            {
                              name: '关键字-3vmcnu',
                              value: 0.2518563717208706
                            },
                            {
                              name: '关键字-se0lm6',
                              value: 0.589286634309161
                            },
                            {
                              name: '关键字-lnhvla',
                              value: 0.7584838977420174
                            },
                            {
                              name: '关键字-0u9kl8',
                              value: 0.12410377705407805
                            },
                            {
                              name: '关键字-g2ow4l',
                              value: 0.18769016430110597
                            },
                            {
                              name: '关键字-0w6j7c',
                              value: 0.5178753198360346
                            },
                            {
                              name: '关键字-bk0ru5',
                              value: 0.5979173248420164
                            }
                          ]
                        }
                      ]
                    });
const theme = ref('tvision');
const chartType = ref('wordcloud');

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