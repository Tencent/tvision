import React from 'react';
import { BasicFlame } from 'tvision-charts-component';

export default function Basic() {
  const options = {
    dataSource: [
      {
        name: '火焰图test',
        type: 'flame',
        descriptions: [{
          show: true,
          text: '火焰图数据来源1：CPU',
          color: 'red',
        }],
        reset: {
          show: true,
          text: '重置',
          color: '#333',
        },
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
        },
      },
    ],
  };

  return (
    <>
      <div>带有重置以及描述的火焰图</div>
      <BasicFlame {...options} />
    </>
  );
}
