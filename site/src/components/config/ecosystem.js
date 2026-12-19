// 同步自 https://github.com/Tencent/tdesign/blob/main/packages/site-components/config/ecosystem.ts
import { isIntranet } from '@/components/utils'

const ecosystemConfigCdn = 'https://tdesign.gtimg.com/site/info/ecosystem.json'
const ecosystemConfigWoaCdn = 'https://tdesign.gtimg.com/site/info/ecosystem-woa.json'

export function getEcosystemLinkTarget (url) {
  return url.includes('tdesign') ? '_self' : '_blank'
}

export async function fetchEcosystemConfig () {
  const endpoint = isIntranet() ? ecosystemConfigWoaCdn : ecosystemConfigCdn
  const response = await fetch(endpoint)

  if (!response.ok) throw new Error(`Failed to fetch ecosystem config: ${response.status}`)
  return response.json()
}
