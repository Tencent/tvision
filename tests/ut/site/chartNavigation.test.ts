/** @jest-environment node */

// Site 站点导航测试，后续随站点测试一并迁移到 Vitest。
import { getSiteNavigation, HOME_PATH } from '../../../site/src/tvision-site-components/config/navigation'

test('WOA uses a chart dropdown and the TVision logo leads to the brand homepage', () => {
  const { chartComponents, home } = getSiteNavigation('tvision.woa.com')

  expect(chartComponents.type).toBe('dropdown')
  expect(HOME_PATH).toBe('/')
  expect(home).toEqual({ path: HOME_PATH, name: 'home' })
})
