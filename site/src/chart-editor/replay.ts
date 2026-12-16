import type { ChartDemoModule, ChartDemoOptions, ChartDemoReplay } from './contract'

export async function replayDemoModule (
  module: ChartDemoModule,
  options: ChartDemoOptions,
  signal: AbortSignal
): Promise<ChartDemoReplay | null> {
  const prepared = module.loadOptions ? await module.loadOptions(signal, options) : options
  if (!prepared) return null

  return {
    options: prepared,
    draw: typeof module.draw === 'function' ? module.draw : null
  }
}
