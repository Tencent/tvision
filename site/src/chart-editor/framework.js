export function normalizeFramework (value) {
  if (value === 'vue3') return 'vue'
  return value === 'vue' || value === 'react' ? value : 'native'
}
