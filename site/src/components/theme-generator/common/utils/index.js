import { Color } from 'tvision-color'
// import cssbeautify from 'cssbeautify'
// import {
//   LIGHT_FUNCTION_COLOR,
//   DARK_FUNCTION_COLOR
// } from '../../color-panel/utils/const'

import generatorVariables from './vars.css?raw' // variables for generator
import generateBaseDarkTheme from './dark-theme-common'


export const generatorSymbol = 'TDESIGN_GENERATOR_SYMBOL'

export const customTheme = 'custom-theme'
export const customDarkTheme = 'custom-dark-theme'

export const CUSTOM_THEME_KEY = '__tvision-custom-theme__'

// init vairables for generator, not TDesign UI component
export function initVariables () {
  let styleSheet
  const themeStylesheet = document.getElementById(generatorSymbol)

  if (!themeStylesheet) {
    styleSheet = document.createElement('style')
    styleSheet.id = generatorSymbol
    styleSheet.innerText = generatorVariables
    document.head.appendChild(styleSheet)
  }
}

// 主题配置序列化
export function stringifyTheme (data) {
  return JSON.stringify(
    data,
    (_key, value) => {
      if (typeof value === 'function') {
        return value.toString()
      }
      return value
    },
    2
  )
}

// 解析主题配置字符串
export function parseTheme (data) {
  return JSON.parse(
    data,
    (_key, value) => {
      if (typeof value === 'string' &&
      /^function\s?\(/.test(value)) {
        const functionTemplate = `(${value})`
        // NOTE: 可能有风险
        // eslint-disable-next-line no-eval
        return eval(functionTemplate)
      }
      return value
    }
  )
}

// generator new theme variables and insert into document
export function generateTvNewTheme (themeOption) {
  const { name, light, dark, value } = themeOption

  if (['tvision'].includes(name)) {
    window.sessionStorage.removeItem(CUSTOM_THEME_KEY)
    updateBrandMain(value)
    return
  }

  const lightThemeName = name
  const darkThemeName = `${name}.dark`

  const theme = {
    name: lightThemeName,
    options: {
      color: []
    }
  }

  const themeDark = {
    name: darkThemeName,
    options: generateBaseDarkTheme()
  }

  if (light?.length) {
    theme.options.color = light
  } else {
    theme.options.color = generatePalette(value)
  }

  if (dark?.length) {
    themeDark.options.color = dark
  } else {
    themeDark.options.color = theme.options.color.slice() // 没有固定就用light的
  }

  // TODO: 换成直接放内存的方案
  window.sessionStorage.setItem(CUSTOM_THEME_KEY, stringifyTheme({
    light: theme,
    dark: themeDark
  }))

  updateBrandMain(value)
}

function generatePalette (color) {
  const number = 8
  const colors = Color.getRandomPalette({ color, number })
  const gradations = Color.getColorGradations({
    colors,
    step: 10,
    remainInput: true
  })
  // TODO: handle situation on "primary at edge"
  // console.log(color, colors, gradations)
  return gradations.map(({ colors, primary }) => colors[primary])
    .concat(
      gradations.map(({ colors, primary }) => colors[Math.max(1, primary - 2)]),
      gradations.map(({ colors, primary }) => colors[Math.min(9, primary + 2)])
    )
}

// update `--theme-generator-brand-main` variable when update theme
export function updateBrandMain (hex) {
  const root = document.documentElement
  root.style.setProperty('--theme-generator-brand-main', hex.toLocaleLowerCase())
}

// handle export and download theme
export function handleDownload () {
  const themes = window.sessionStorage.getItem(CUSTOM_THEME_KEY)
  if (!themes) return

  const content = themes

  const blob = new Blob([content], { type: 'text' })
  const cssUrl = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.download = 'theme.json'
  a.target = '_blank'
  a.href = cssUrl
  a.click()
}

// set attach node, to resolve web component shadow root dom issue
export function handleAttach () {
  return (
    document
      .querySelector('td-theme-generator')
      ?.shadowRoot?.querySelector?.('.theme-generator') || document.body
  )
}

// transform percentage string to float string
export function replacePercentages (str) {
  return str.replace(/(\d+(\.\d+)?)%/g, (match, number) => {
    return `${parseFloat(number) / 100}`
  })
}
