import React, { useState } from 'react'
import TvisionCharts from 'tvision-charts-react'
import { createOptions, renderTopology } from './options'

export default function Demo ({ theme = 'tvision' }) {
  const [options] = useState(createOptions)

  return (
    <div style={{ height: 350, position: 'relative' }}>
      <TvisionCharts
        className="tvision-demo__content"
        chartType="topo"
        options={options}
        theme={theme}
        onChartReady={renderTopology}
        onChartUpdated={renderTopology}
      />
    </div>
  )
}
