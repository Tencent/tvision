---
order: 0
title: 火焰图
---


````jsx
import { BasicFlame } from 'tvision-charts-component';

var dataSource = [
    {
        name:'火焰图demo',
        type: 'flame',
        data: {
          name: 'root',
          value: 100,
          children: [
            {
              name: 'unix`sys_syscall',
              value: 30,
              children: [
                {
                  name: 'genunix`syscall_mstate',
                  value: 10,
                }, {
                  name: 'genunix`segkp_release_internal',
                  value: 2,
                }, {
                  name: 'genunix`schedctl_freepage',
                  value: 12,
                  children: [
                    {
                      name: 'genunix`pvn_plist_init',
                      value: 2,
                      children: [
                        { name: 'unix`page_lookup', value: 1 },
                      ],
                    },
                  ],
                },
              ],
            },
            { name: 'unix`page_lookup_create', value: 70 },
          ],
        }
    }
];
ReactDOM.render(
  <div>
    <BasicFlame 
      dataSource={dataSource}>
    </BasicFlame>
  </div>
, mountNode);
````