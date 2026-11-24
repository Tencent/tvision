<template>
  <div class="tvision-demo__container">
    <div class="tvision-demo__body">
      <tvision-charts  class="tvision-demo__content" chartType="flame" :options="options" :theme="theme" />
      
    </div>
  </div>
</template>

<script lang="jsx">

export default {
  props: ['theme'],
  data () {
    return {
      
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
                 ],
                 grid: {
                   top: 0,
                   bottom: 0,
                   left: 0,
                   right: 0
                 }
               }
    }
  },
}
</script>

<style lang="less">
.tvision-demo {
  &__container {
    transition: all .3s;
  }
  &__toolbar {
    position: relative;
    height: 40px;
  }
  &__theme {
    position: absolute;
    bottom: 0;
    right: 16px;
  }
  &__body {
    padding: 8px 32px 16px;
  }
  &__content {
    height: 350px;
  }
}
</style>
