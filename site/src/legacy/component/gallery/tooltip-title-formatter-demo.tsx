import React, { useState } from 'react';
import { BasicLine } from 'tvision-charts-component';

/**
 * 验证 tooltip.titleFormatter（格式化 tooltip 标题，用于时间序列场景）
 *
 * 两个图共用同一份数据，x 轴为秒级时间戳。鼠标悬停对比 tooltip 的标题行：
 * 1. 上图未传 titleFormatter，标题应为原始时间戳；
 * 2. 下图传了 titleFormatter，标题应为格式化后的时间；
 * 3. 两图的数值行（系列名 + 值）应完全一致，说明只影响标题；
 * 4. 两图 x 轴刻度都应保持原始时间戳，说明不污染坐标轴。
 */

const BASE_TS = 1587959414; // 约 2020-04-27
const POINT_COUNT = 60;
const LINE_COUNT = 2;

const pad = (n: number) => String(n).padStart(2, '0');
const formatTs = (axisValueLabel: string) => {
  const ts = Number(axisValueLabel);
  if (!Number.isFinite(ts)) {
    return axisValueLabel;
  }
  const d = new Date(ts * 1000);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

const getOption = (withTitleFormatter: boolean) => {
  const axisData = [];
  for (let j = 0; j < POINT_COUNT; j++) {
    axisData.push(BASE_TS + j * 60); // 每分钟一个点
  }

  const seriesData = [];
  for (let i = 0; i < LINE_COUNT; i++) {
    const data = [];
    for (let j = 0; j < POINT_COUNT; j++) {
      data.push(Number((20 + Math.random() * 20).toFixed(2)));
    }
    seriesData.push({
      data,
      type: 'line',
      smooth: false,
      name: `ins-demo674-${i}`,
    });
  }

  return {
    animation: false,
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: axisData,
      axisLabel: { autoHidden: false },
    },
    yAxis: [{ type: 'value' }],
    legend: { show: true },
    tooltip: {
      trigger: 'axis',
      show: true,
      enterable: true,
      ...(withTitleFormatter ? { titleFormatter: formatTs } : {}),
    },
    series: seriesData,
  };
};

export function TooltipTitleFormatterDemo() {
  const [rawOption] = useState(() => getOption(false));
  const [formattedOption] = useState(() => getOption(true));

  return (
    <div style={{ padding: 12 }}>
      <div
        style={{
          fontSize: 12,
          color: '#333',
          background: '#f5f6f7',
          borderLeft: '3px solid #0052d9',
          padding: '10px 12px',
          lineHeight: 1.8,
          marginBottom: 12,
        }}
      >
        <b>验证点：tooltip.titleFormatter（格式化 tooltip 标题，用于时间序列场景）</b>
        <br />
        x 轴 data 为<b>秒级时间戳原始值</b>。鼠标悬停对比两张图的 tooltip <b>标题行</b>：
        <br />
        1. 上图未传 <code>titleFormatter</code>，标题应为原始时间戳；
        <br />
        2. 下图传了 <code>titleFormatter</code>，标题应为格式化后的时间；
        <br />
        3. 两图<b>数值行</b>应完全一致，说明只影响标题；
        <br />
        4. 两图 <b>x 轴刻度</b>都应保持原始时间戳，说明不污染坐标轴。
      </div>

      <div style={{ display: 'flex', gap: 16 }}>
        <div style={{ width: '50%' }}>
          <h3 style={{ margin: '0 0 4px', fontSize: 14 }}>1. 未传 titleFormatter（对照组）</h3>
          <p style={{ margin: '0 0 8px', fontSize: 12, color: '#666' }}>标题 = 原始时间戳</p>
          <BasicLine height="300px" {...rawOption} chartRef={(ref) => {
            (window as any).chartRaw = ref;
          }} />
        </div>
        <div style={{ width: '50%' }}>
          <h3 style={{ margin: '0 0 4px', fontSize: 14 }}>2. 传入 titleFormatter（实验组）</h3>
          <p style={{ margin: '0 0 8px', fontSize: 12, color: '#666' }}>标题 = 格式化后的时间</p>
          <BasicLine height="300px" {...formattedOption} chartRef={(ref) => {
            (window as any).chartFormatted = ref;
          }} />
        </div>
      </div>
    </div>
  );
}
