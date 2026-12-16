import type { Chart } from 'tvision-charts'

export type ChartDemoOptions = Record<string, unknown>

export interface ChartDemoCase {
  title: string
  options: ChartDemoOptions
}

export interface ChartDemoModule {
  createOptions: () => ChartDemoOptions
  createCases?: () => ChartDemoCase[]
  loadOptions?: (signal: AbortSignal, options: ChartDemoOptions) => ChartDemoOptions | null | Promise<ChartDemoOptions | null>
  draw?: (chart: Chart) => void
}

export interface ChartDemoReplay {
  options: ChartDemoOptions
  draw: ((chart: Chart) => void) | null
}
