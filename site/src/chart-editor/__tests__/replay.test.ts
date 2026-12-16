import { describe, expect, it, vi } from 'vitest'

import type { ChartDemoModule } from '../contract'
import { replayDemoModule } from '../replay'

const signal = new AbortController().signal

describe('replayDemoModule', () => {
  it('返回配置和运行时绘制函数', async () => {
    const draw = vi.fn()
    const module: ChartDemoModule = { createOptions: () => ({}), draw }

    const replay = await replayDemoModule(module, { title: 'demo' }, signal)

    expect(replay?.options).toEqual({ title: 'demo' })
    expect(replay?.draw).toBe(draw)
  })

  it('把 loadOptions 的结果合并进配置', async () => {
    const loadOptions = vi.fn(async (_signal: AbortSignal, options: Record<string, unknown>) => ({
      ...options,
      data: [1]
    }))
    const module: ChartDemoModule = { createOptions: () => ({}), loadOptions }

    const replay = await replayDemoModule(module, { title: 'demo' }, signal)

    expect(loadOptions).toHaveBeenCalledWith(signal, { title: 'demo' })
    expect(replay).toEqual({ options: { title: 'demo', data: [1] }, draw: null })
  })

  it('数据加载失败时返回 null', async () => {
    const module: ChartDemoModule = { createOptions: () => ({}), loadOptions: async () => null }

    expect(await replayDemoModule(module, {}, signal)).toBeNull()
  })
})
