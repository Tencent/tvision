import React, { useMemo, useState } from 'react'
import TvisionCharts from 'tvision-charts-react'
import { createOptions } from './options'

export default function Demo ({ theme = 'tvision' }) {
  const [reversed, setReversed] = useState(false)
  const options = useMemo(() => createOptions(reversed), [reversed])

  return (
    <div>
      <button type="button" aria-pressed={reversed} onClick={() => setReversed(value => !value)}>
        反转数据
      </button>
      <div style={{ height: 350 }}>
        <TvisionCharts className="tvision-demo__content" chartType="line" options={options} theme={theme} />
      </div>
    </div>
  )
}
