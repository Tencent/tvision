import React, { useEffect, useRef } from 'react';
import { TCharts } from '../proxy';
import { ChartProps } from './chart';
import { compareObjWithoutFunction } from './compareObjWithoutFunction';


interface InnerProps {
  chartType: string;
  getOptions: (options: any) => any;
}

export function FunctionChart<T extends ChartProps & InnerProps>(props: T) {
  const { chartType, getOptions = (e: T) => e, theme = '', chartRef } = props;
  const chartInstRef = useRef<any | null>();
  const oldPropsRef = useRef<T | null>(({} as any) as T);

  const setDom = (dom: HTMLElement | null) => {
    if (dom) {
      if (!(chartInstRef.current instanceof TCharts)) {
        chartInstRef.current = new TCharts(chartType, null);
        chartRef(chartInstRef.current);
      }
      chartInstRef.current?.init(chartType, dom);
    }
  };

  useEffect(() => () => {
    chartInstRef.current?.destroy?.();
    chartInstRef.current = null;
    oldPropsRef.current = null;
  }, []);


  useEffect(() => {
    if (chartInstRef.current && !compareObjWithoutFunction(oldPropsRef.current, props)) {
      const options = getOptions(props);
      chartInstRef.current.setOption?.(options, theme);
    }
    oldPropsRef.current = props;
  }, [props]);

  const {  width, height } = props;
  return (
      <div style={{ height, width }} ref={(inst) => {
        setDom(inst);
      }}></div>
  );
}
