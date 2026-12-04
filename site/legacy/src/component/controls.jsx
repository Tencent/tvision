// eslint-disable-next-line no-use-before-define -- JSX uses the classic React runtime.
import React from 'react'

export function Button (props) {
  return <button type="button" {...props} />
}

export function Alert ({ children }) {
  return <span role="alert">{children}</span>
}

export function Text ({ children }) {
  return <span>{children}</span>
}

export function InputNumber ({ value, max, onChange }) {
  return (
    <input
      type="number"
      min={1}
      max={max}
      value={value}
      onChange={({ target }) => {
        if (target.validity.valid && Number.isFinite(target.valueAsNumber)) onChange(target.valueAsNumber)
      }}
    />
  )
}

export const message = {
  warning ({ content }) {
    const status = document.getElementById('legacy-demo-messages')
    const item = document.createElement('div')
    item.textContent = content
    status.append(item)
    window.setTimeout(() => item.remove(), 5000)
  }
}
