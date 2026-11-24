export const applyIndent = (content) => {
  let navHtml = ''
  content = content.replace(/<nav[\s\S]*?>[\s\S]*?<\/nav>/gi, ($0) => {
    navHtml = $0
    return ''
  })

  const wrappedContent = wrapLevelHtml(content)
  return `${navHtml}${wrappedContent}`
}

const wrapLevelHtml = (content) => {
  const _content = content

  const deepest = 5
  const recursive = (section, level) => {
    if (!section) return ''

    const levelReg = new RegExp(`<h${level}[\\s\\S]*?>[\\s\\S]*?<\\/h${level}>`, 'gi')
    const matches = section.match(levelReg)
    if (!matches) return section

    let newSections = section.split(levelReg)

    if (level + 1 <= deepest) {
      newSections = newSections.map((section) => recursive(section, level + 1))
    }
    return newSections.map((section, index) => index
      ? `<div class="section" style="padding-left: ${level > 2 ? 24 : 0}px">${matches[index - 1]}${section}</div>`
      : section
    ).join('')
  }
  const wrapped = recursive(_content, 2)
  return wrapped
}
