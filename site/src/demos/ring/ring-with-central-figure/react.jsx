import React, { useMemo } from 'react'
import TvisionCharts from 'tvision-charts-react'
import { createOptions } from './options'

export default function Demo ({ theme = 'tvision' }) {
  const options = useMemo(() => createOptions(theme), [theme])

  return (
    <div style={{ height: 350 }}>
      <TvisionCharts className="tvision-demo__content" chartType="pie" options={options} theme={theme} />
    </div>
  )
}
