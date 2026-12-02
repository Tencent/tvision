export function normalizeFramework (value) {
  return value === 'vue' || value === 'react' ? value : 'native'
}
