import { describe, expect, it, vi } from 'vitest'
import { draw } from '@tvision-site/src/demos/topo/visio-topo/options'
import { replayDemo } from '@tvision-site/src/chart-editor/replay'

describe('replayDemo', () => {
  const signal = new AbortController().signal

  it('没有本地示例时仍能打开完整快照', async () => {
    const options = { title: 'demo' }
    const replay = await replayDemo(undefined, options, signal)
    expect(replay.options).toBe(options)
    expect(replay.draw).toBeUndefined()
  })

  it('加载数据后只传递绘制函数，等待图表就绪再绘制', async () => {
    const draw = vi.fn()
    const loadOptions = vi.fn(async (_signal: AbortSignal, options: Record<string, unknown>) => ({
      ...options, data: [1]
    }))
    const demo = { loadConfig: async () => ({ draw, loadOptions }) }
    const replay = await replayDemo(demo, { title: 'demo' }, signal)

    expect(loadOptions).toHaveBeenCalledWith(signal, { title: 'demo' })
    expect(replay).toEqual({ options: { title: 'demo', data: [1] }, draw })
    expect(draw).not.toHaveBeenCalled()
  })

  it('数据加载失败时报告错误', async () => {
    const demo = { loadConfig: async () => ({ loadOptions: async () => null }) }
    await expect(replayDemo(demo, {}, signal)).rejects.toThrow('无法加载示例数据。')
  })

  it('切换示例后丢弃仍在加载的配置', async () => {
    const request = new AbortController()
    const loadOptions = async () => {
      request.abort()
      return { data: [1] }
    }
    const demo = { loadConfig: async () => ({ loadOptions }) }
    await expect(replayDemo(demo, {}, request.signal)).rejects.toMatchObject({ name: 'AbortError' })
  })
})

describe('拓扑绘制', () => {
  it('首次 setOption 后绘制，更新时重绘，卸载后跳过绘制', async () => {
    const network = { registerImages: vi.fn(), add: vi.fn(), layout: vi.fn() }
    const chart = {
      container: { isConnected: true },
      optionManager: { isDarkTheme: () => false },
      network: undefined as typeof network | undefined
    }
    const ready = draw(chart)
    chart.network = network
    await ready
    expect(network.add).toHaveBeenCalledTimes(1)
    await draw(chart)
    const pending = draw(chart)
    chart.container.isConnected = false
    await pending
    expect(network.add).toHaveBeenCalledTimes(2)
  })

  it('绘制异常可由预览组件捕获', async () => {
    const network = { registerImages () { throw new Error('draw failed') } }
    await expect(draw({ container: { isConnected: true }, network })).rejects.toThrow('draw failed')
  })
})
