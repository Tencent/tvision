import React, { useState } from 'react'
import TvisionCharts from 'tvision-charts-react'
import { createOptions } from './options'

export default function Demo ({ theme = 'tvision' }) {
  const [options] = useState(createOptions)

  return (
    <div style={{ height: 350 }}>
      <TvisionCharts className="tvision-demo__content" chartType="liquidFill" options={options} theme={theme} />
    </div>
  )
}
