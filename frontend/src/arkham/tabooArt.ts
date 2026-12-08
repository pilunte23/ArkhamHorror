import type { TabooList } from '@/arkham/types/TabooList'

type TabooArt = 'Chained' | 'Unchained' | 'Forbidden'

// These faces are from the FAQ 2.5 image set. Earlier lists are included only
// when they have the same adjustment as the text printed on that face.
const tabooFaces: Record<string, { first: TabooList; art: TabooArt }> = {
  '01073': { first: 'TabooList22', art: 'Chained' },
  '02026': { first: 'TabooList18', art: 'Forbidden' },
  '02108': { first: 'TabooList21', art: 'Chained' },
  '05159': { first: 'TabooList16', art: 'Chained' },
  '05231': { first: 'TabooList18', art: 'Chained' },
  '06332': { first: 'TabooList22', art: 'Chained' },
  '07197': { first: 'TabooList20', art: 'Unchained' },
  '07308': { first: 'TabooList20', art: 'Unchained' },
  '08099': { first: 'TabooList20', art: 'Chained' },
  '09077': { first: 'TabooList23', art: 'Chained' },
  '09108': { first: 'TabooList21', art: 'Chained' },
  '09117': { first: 'TabooList22', art: 'Chained' },
  '10031': { first: 'TabooList25', art: 'Chained' },
  '10037': { first: 'TabooList24', art: 'Unchained' },
  '10060': { first: 'TabooList23', art: 'Chained' },
  '10085': { first: 'TabooList25', art: 'Chained' },
  '10098': { first: 'TabooList25', art: 'Chained' },
  '11031': { first: 'TabooList25', art: 'Unchained' },
  '11055': { first: 'TabooList25', art: 'Chained' },
  '11117': { first: 'TabooList24', art: 'Unchained' },
  '60233': { first: 'TabooList24', art: 'Forbidden' },
  '60327': { first: 'TabooList21', art: 'Unchained' },
}

export function tabooArtSuffix(cardCode: string, taboo?: TabooList, mutated?: string): string {
  if (mutated) return `_${mutated}`
  if (!taboo) return ''
  const face = tabooFaces[cardCode.replace(/^c/, '')]
  if (!face || Number(taboo.slice(9)) < Number(face.first.slice(9))) return ''
  return `_${face.art}`
}

export function withoutTabooFace(url: string): string {
  return url.replace(/(\/cards\/\d+)_(?:Chained|Unchained|Forbidden)(?=\.avif(?:[?#]|$))/, '$1')
}
