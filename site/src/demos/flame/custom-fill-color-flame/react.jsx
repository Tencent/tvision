import React, { useEffect, useState } from 'react'
import TvisionCharts from 'tvision-charts-react'
import { loadOptions } from './options'

export default function Demo ({ theme = 'tvision' }) {
  const [options, setOptions] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    loadOptions(controller.signal).then(loaded => {
      if (!controller.signal.aborted && loaded) setOptions(loaded)
    })
    return () => controller.abort()
  }, [])

  return (
    <div style={{ height: 350 }}>
      {options && <TvisionCharts className="tvision-demo__content" chartType="flame" options={options} theme={theme} />}
    </div>
  )
}
