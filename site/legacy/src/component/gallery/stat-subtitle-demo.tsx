import React, { useEffect, useState } from 'react';
import { BasicStat } from 'tvision-charts-component';

/**
 * stat 副标题（subTitle）对照式验证 demo
 * 对齐 v2 67f8b46f「feat: stat支持subtitle」+ a96067ac「feat(stat): subtitle支持自定义样式」
 *
 * 对照矩阵：
 *   ① 对照组：不传 subTitle → 不渲染任何副标题 DOM
 *   ② 实验组：center + 字符串 subTitle → 居中、默认样式（marginTop 20、12px、rgba(0,0,0,.5)）
 *   ③ 实验组：left + ReactNode subTitle → 左对齐 16px、富文本节点生效
 *   ④ 实验组：center + subTitleStyle { marginTop: 60 } → 浅合并（marginTop 被覆盖、其余默认保留）
 *   ⑤ 实验组：subTitleStyle { top:'auto', bottom:16, marginTop:0 } → 锚定容器底部
 */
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

interface Row { name: string; detail: string; ok: boolean }

const near = (a: number, b: number, tol = 3) => Math.abs(a - b) <= tol;

const cellStyle: React.CSSProperties = {
  width: 320,
  border: '1px solid #eee',
  borderRadius: 8,
  padding: 8,
  marginRight: 16,
  marginBottom: 16,
};

export function StatSubtitleDemo() {
  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const results: Row[] = [];
      const add = (name: string, ok: boolean, detail: string) => results.push({ name, detail, ok });

      /**
       * 找副标题元素：BasicStat 根节点是 position:relative 的包裹层，
       * 副标题是其下唯一 position:absolute 的 div（Canvas 绘制内容都在 canvas 内，不在 DOM 层）。
       * 几何断言以「relative 包裹层」为参照系（而非外层 cell 容器，cell 有 padding/标题行）。
       */
      const findSubtitle = (id: string): HTMLDivElement | null => {
        const box = document.getElementById(id);
        if (!box) return null;
        const els = Array.from(box.querySelectorAll('div'));
        const sub = els.find(d => {
          const s = getComputedStyle(d);
          return s.position === 'absolute' && d.parentElement && getComputedStyle(d.parentElement).position === 'relative';
        });
        return (sub as HTMLDivElement) || null;
      };

      // ① 对照组：无 subTitle → 无副标题 DOM
      add('① 不传 subTitle 时不渲染副标题', findSubtitle('subtitle-none') === null,
        findSubtitle('subtitle-none') === null ? '未找到副标题元素（符合预期）' : '意外出现副标题元素');

      // ② center + 字符串
      const c2 = document.getElementById('subtitle-center');
      const s2 = findSubtitle('subtitle-center');
      if (c2 && s2) {
        const cs = getComputedStyle(s2);
        const boxRect = (s2.parentElement as HTMLDivElement).getBoundingClientRect();
        const subRect = s2.getBoundingClientRect();
        add('② 副标题文本内容', s2.textContent === '较前一天 ↘ 12%', `textContent=${JSON.stringify(s2.textContent)}`);
        add('② 居中样式（textAlign=center, left=0, right=0）',
          cs.textAlign === 'center' && cs.left === '0px' && cs.right === '0px',
          `textAlign=${cs.textAlign}, left=${cs.left}, right=${cs.right}`);
        add('② 默认颜色 rgba(0,0,0,0.5)（字符串 subTitle）', cs.color === 'rgba(0, 0, 0, 0.5)', `color=${cs.color}`);
        add('② 默认字号 12px / 行高 20px', cs.fontSize === '12px' && cs.lineHeight === '20px',
          `fontSize=${cs.fontSize}, lineHeight=${cs.lineHeight}`);
        // 几何断言：副标题顶端 = 包裹层中线 + 20px（与 Canvas 内数值中线对齐逻辑一致）
        add('② 几何：副标题位于图表中线下方 20px',
          near(subRect.top, boxRect.top + boxRect.height / 2 + 20, 3),
          `实测 ${subRect.top - boxRect.top}px（图表高 ${boxRect.height}，期望 ${boxRect.height / 2 + 20}）`);
      } else {
        add('② 副标题渲染', false, '未找到容器或副标题元素');
      }

      // ③ left + ReactNode
      const c3 = document.getElementById('subtitle-left');
      const s3 = findSubtitle('subtitle-left');
      if (c3 && s3) {
        const cs = getComputedStyle(s3);
        const boxRect = (s3.parentElement as HTMLDivElement).getBoundingClientRect();
        const subRect = s3.getBoundingClientRect();
        // 富文本断言逐项展开，避免复合条件掩盖真实失败点
        const i1 = s3.textContent!.indexOf('较前一天');
        const i2 = s3.textContent!.indexOf('↘ 12%');
        const hasSpan = s3.querySelector('span') !== null;
        add('③ 富文本 ReactNode 生效', i1 >= 0 && i2 >= 0 && hasSpan,
          `i1=${i1}, i2=${i2}, hasSpan=${hasSpan}, textContent=${JSON.stringify(s3.textContent)}`);
        // left=16px 为计算值（px）；right 是内联样式 'auto'（计算值会解析成使用的 px，不可比）
        add('③ 左对齐样式（textAlign=left, left=16px, inline right=auto）',
          cs.textAlign === 'left' && cs.left === '16px' && s3.style.right === 'auto',
          `textAlign=${cs.textAlign}, left=${cs.left}, inlineRight=${s3.style.right}`);
        add('③ 几何：副标题左缘 = 图表左缘 + 16px',
          near(subRect.left, boxRect.left + 16, 2),
          `实测偏移 ${(subRect.left - boxRect.left).toFixed(1)}px（期望 16）`);
        add('③ 几何：副标题仍在中线下方 20px（left 不影响垂直位置）',
          near(subRect.top, boxRect.top + boxRect.height / 2 + 20, 3),
          `实测 ${subRect.top - boxRect.top}px（期望 ${boxRect.height / 2 + 20}）`);
      } else {
        add('③ 副标题渲染', false, '未找到容器或副标题元素');
      }

      // ④ center + subTitleStyle { marginTop: 60 }
      const c4 = document.getElementById('subtitle-margin');
      const s4 = findSubtitle('subtitle-margin');
      if (c4 && s4) {
        const cs = getComputedStyle(s4);
        const boxRect = (s4.parentElement as HTMLDivElement).getBoundingClientRect();
        const subRect = s4.getBoundingClientRect();
        add('④ subTitleStyle 浅合并：marginTop 60 覆盖默认 20', cs.marginTop === '60px', `marginTop=${cs.marginTop}`);
        add('④ subTitleStyle 浅合并：其余默认保留（12px）', cs.fontSize === '12px', `fontSize=${cs.fontSize}`);
        add('④ 几何：副标题位于中线下方 60px',
          near(subRect.top, boxRect.top + boxRect.height / 2 + 60, 3),
          `实测 ${subRect.top - boxRect.top}px（期望 ${boxRect.height / 2 + 60}）`);
      } else {
        add('④ 副标题渲染', false, '未找到容器或副标题元素');
      }

      // ⑤ subTitleStyle { top:'auto', bottom:16, marginTop:0 }
      const c5 = document.getElementById('subtitle-bottom');
      const s5 = findSubtitle('subtitle-bottom');
      if (c5 && s5) {
        const cs = getComputedStyle(s5);
        const boxRect = (s5.parentElement as HTMLDivElement).getBoundingClientRect();
        const subRect = s5.getBoundingClientRect();
        // top 是内联 'auto'（计算值会解析成使用 px）；bottom/marginTop 取计算值
        add('⑤ bottom 锚定样式（inline top=auto, bottom=16px, marginTop=0）',
          s5.style.top === 'auto' && cs.bottom === '16px' && cs.marginTop === '0px',
          `inlineTop=${s5.style.top}, bottom=${cs.bottom}, marginTop=${cs.marginTop}`);
        add('⑤ 几何：副标题底缘 = 图表底缘 - 16px',
          near(subRect.bottom, boxRect.bottom - 16, 3),
          `实测距底 ${(boxRect.bottom - subRect.bottom).toFixed(1)}px（期望 16）`);
      } else {
        add('⑤ 副标题渲染', false, '未找到容器或副标题元素');
      }

      // 反向断言：② 左缘贴着图表左缘（无 16px 偏移）≠ ③ 的 16px → 对齐与 textAlign 联动
      if (c2 && s2 && c3 && s3) {
        const w2 = (s2.parentElement as HTMLDivElement).getBoundingClientRect();
        const w3 = (s3.parentElement as HTMLDivElement).getBoundingClientRect();
        const off2 = s2.getBoundingClientRect().left - w2.left;
        const off3 = s3.getBoundingClientRect().left - w3.left;
        add('反向：center 无左偏移而 left 偏移 16px（对齐联动）', !near(off2, 16, 2) && near(off3, 16, 2),
          `② 左偏移=${off2.toFixed(1)}px，③ 左偏移=${off3.toFixed(1)}px（left 对齐应为 16px）`);
      }

      // 图表本体在副标题之下正常初始化（render 覆盖后 proxyElement ref 仍生效）
      const canvasCount = document.querySelectorAll('#test canvas').length;
      add('图表在副标题之下正常初始化（canvas 已创建）', canvasCount >= 5, `页面 canvas 总数=${canvasCount}（5 张图，每张 ≥1）`);

      setRows(results);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const passN = rows.filter(r => r.ok).length;
  return (
    <div>
      <h3>stat subTitle 副标题验证（v2 67f8b46f + a96067ac）</h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start' }}>
        {/* ① 对照组：无 subTitle */}
        <div id="subtitle-none" style={cellStyle}>
          <div style={{ marginBottom: 4, fontSize: 12 }}>① 无 subTitle（对照组）</div>
          <BasicStat
            height={180}
            dataSource={dataSource}
            xAxis={xAxis}
            stat={{ title: { value: 'CPU利用率' }, label: { value: 67.5, color: '#006EFF' }, unit: '%' }}
          />
        </div>
        {/* ② center + 字符串 */}
        <div id="subtitle-center" style={cellStyle}>
          <div style={{ marginBottom: 4, fontSize: 12 }}>② textAlign center + 字符串 subTitle</div>
          <BasicStat
            height={180}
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
        {/* ③ left + ReactNode */}
        <div id="subtitle-left" style={cellStyle}>
          <div style={{ marginBottom: 4, fontSize: 12 }}>③ textAlign left + ReactNode subTitle</div>
          <BasicStat
            height={180}
            dataSource={dataSource}
            xAxis={xAxis}
            stat={{
              title: { value: 'CPU利用率' },
              label: { value: 67.5, color: '#006EFF' },
              unit: '%',
              textAlign: 'left',
              subTitle: (
                <span>
                  较前一天 <span style={{ color: '#F5222D' }}>↘ 12%</span>
                </span>
              ),
            }}
          />
        </div>
        {/* ④ subTitleStyle marginTop */}
        <div id="subtitle-margin" style={cellStyle}>
          <div style={{ marginBottom: 4, fontSize: 12 }}>④ subTitleStyle { '{ marginTop: 60 }' }（大字号避让）</div>
          <BasicStat
            height={200}
            dataSource={dataSource}
            xAxis={xAxis}
            stat={{
              title: { value: '(当前)ins-demo250' },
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
        {/* ⑤ bottom 锚定 */}
        <div id="subtitle-bottom" style={cellStyle}>
          <div style={{ marginBottom: 4, fontSize: 12 }}>⑤ subTitleStyle { '{ top:\'auto\', bottom:16, marginTop:0 }' }</div>
          <BasicStat
            height={200}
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

      <table id="subtitleResultTable" style={{ borderCollapse: 'collapse', marginTop: 8 }}>
        <tbody>
          <tr>
            <th style={{ border: '1px solid #dcdcdc', padding: 4, textAlign: 'left' }}>检查项</th>
            <th style={{ border: '1px solid #dcdcdc', padding: 4, textAlign: 'left' }}>实测值</th>
            <th style={{ border: '1px solid #dcdcdc', padding: 4, textAlign: 'left' }}>判定</th>
          </tr>
          {rows.map((r, i) => (
            <tr key={i}>
              <th style={{ border: '1px solid #dcdcdc', padding: 4, textAlign: 'left', whiteSpace: 'nowrap' }}>{r.name}</th>
              <td style={{ border: '1px solid #dcdcdc', padding: 4, textAlign: 'left', whiteSpace: 'nowrap' }}>{r.detail}</td>
              <td style={{ border: '1px solid #dcdcdc', padding: 4, textAlign: 'left', color: r.ok ? '#0a7a2f' : '#c0392b', fontWeight: 'bold' }}>
                {r.ok ? 'PASS' : 'FAIL'}
              </td>
            </tr>
          ))}
          {rows.length > 0 && (
            <tr>
              <th style={{ border: '1px solid #dcdcdc', padding: 4, textAlign: 'left' }}>合计</th>
              <td colSpan={2} style={{ border: '1px solid #dcdcdc', padding: 4, textAlign: 'left', color: passN === rows.length ? '#0a7a2f' : '#c0392b', fontWeight: 'bold' }}>
                {passN} / {rows.length} PASS
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
