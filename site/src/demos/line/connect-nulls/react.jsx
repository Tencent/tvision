import React, { useState } from 'react'
import TvisionCharts from 'tvision-charts-react'
import { createCases } from './options'

export default function Demo ({ theme = 'tvision' }) {
  const [cases] = useState(createCases)
  return cases.map(({ title, options }) => (
    <section key={title}>
      <h2>{title}</h2>
      <div style={{ height: 350 }}>
        <TvisionCharts className="tvision-demo__content" chartType="line" options={options} theme={theme} />
      </div>
    </section>
  ))
}
