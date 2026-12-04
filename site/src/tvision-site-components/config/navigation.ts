export const HOME_PATH = '/'

const CHART_OVERVIEW_PATH = '/tchart/chart/overview'

export function getSiteNavigation (hostname: string, additionalInternalHosts = '') {
  const internalHostSuffixes = [
    'woa.com',
    ...additionalInternalHosts.split(',').map((host) => host.trim().toLowerCase()).filter(Boolean)
  ]
  const host = hostname.toLowerCase()
  const isInternal = internalHostSuffixes.some((suffix) => host === suffix || host.endsWith(`.${suffix}`))

  return {
    chartComponents: {
      path: CHART_OVERVIEW_PATH,
      type: isInternal ? 'dropdown' : 'link'
    },
    home: isInternal
      ? { path: HOME_PATH, name: 'home' }
      : { path: HOME_PATH, redirect: CHART_OVERVIEW_PATH }
  }
}
