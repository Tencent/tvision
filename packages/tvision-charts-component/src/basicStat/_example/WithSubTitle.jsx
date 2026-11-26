import React from 'react';
import { BasicStat } from 'tvision-charts-component';

/**
 * 带副标题（subTitle）的数字图示例
 * - 演示 textAlign 居中/左对齐 与 subTitle 的对齐联动
 * - 演示大字号 label.size 场景下用 subTitleStyle 避免重叠
 */
export default function WithSubTitle() {
  const dataSource = [
    {
      name: 'CPU利用率',
      type: 'line',
      smooth: false,
      lineStyle: { normal: { width: 1 } },
      data: [10.8, 10.6, 10.3, 10.8, 10.2, 10.5, 10.5, 10.4, 10.1, 20.1, 1.9, 10.5, 10.3, 10.6],
    },
  ];

  const xAxis = {
    data: [10.8, 10.6, 10.3, 10.8, 10.2, 10.5, 10.5, 10.4, 10.1, 20.1, 1.9, 10.5, 10.3, 10.6],
    splitLine: { show: false },
  };

  return (
    <div>
      {/* 1. textAlign=center + 字符串 subTitle */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ marginBottom: 8 }}>居中对齐 + 字符串副标题</div>
        <div style={{ width: 320, border: '1px solid #eee', borderRadius: 8 }}>
          <BasicStat
            height={200}
            dataSource={dataSource}
            xAxis={xAxis}
            stat={{
              title: { value: 'CPU利用率' },
              label: { value: 67.5, color: '#006EFF' },
              unit: '%',
              textAlign: 'center',
              subTitle: '较前一天 ↘ 12%',
            }}
          />
        </div>
      </div>

      {/* 2. textAlign=left + ReactNode subTitle */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ marginBottom: 8 }}>左对齐 + 富文本副标题</div>
        <div style={{ width: 320, border: '1px solid #eee', borderRadius: 8 }}>
          <BasicStat
            height={200}
            dataSource={dataSource}
            xAxis={xAxis}
            stat={{
              title: { value: 'ins-demo868' },
              label: { value: 13134, color: '#2DCB56' },
              unit: '%',
              textAlign: 'left',
              subTitle: (
                <span style={{ color: 'rgba(0,0,0,0.5)' }}>
                  较前一天 <span style={{ color: '#F5222D' }}>↘ 12%</span>
                </span>
              ),
            }}
          />
        </div>
      </div>

      {/* 3. 大字号 label.size + 用 subTitleStyle 避免重叠 */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ marginBottom: 8 }}>大字号场景：通过 subTitleStyle 自定义 marginTop 避让</div>
        <div style={{ width: 360, border: '1px solid #eee', borderRadius: 8 }}>
          <BasicStat
            height={220}
            dataSource={dataSource}
            xAxis={xAxis}
            stat={{
              title: { value: '(当前)ins-demo250(as-kubernetes-np-q0bedejg1)' },
              label: { value: '4,649', size: 80, color: '#2DCB56' },
              textAlign: 'center',
              subTitle: (
                <span>
                  较上周同期 <span style={{ color: '#2DCB56' }}>↘ 16.7%</span>
                </span>
              ),
              subTitleStyle: { marginTop: 60 },
            }}
          />
        </div>
      </div>

      {/* 4. 用 bottom 锚定容器底部 */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ marginBottom: 8 }}>用 subTitleStyle 锚定容器底部（bottom: 16）</div>
        <div style={{ width: 360, border: '1px solid #eee', borderRadius: 8 }}>
          <BasicStat
            height={220}
            dataSource={dataSource}
            xAxis={xAxis}
            stat={{
              title: { value: '订单数' },
              label: { value: 8848, color: '#006EFF', size: 60 },
              textAlign: 'center',
              subTitle: (
                <span>
                  环比 <span style={{ color: '#52c41a' }}>↗ 23.5%</span>
                </span>
              ),
              subTitleStyle: { top: 'auto', bottom: 16, marginTop: 0 },
            }}
          />
        </div>
      </div>
    </div>
  );
}
