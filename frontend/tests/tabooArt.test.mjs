import assert from 'node:assert/strict'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

async function load(t) {
  const server = await createServer({
    root: fileURLToPath(new URL('..', import.meta.url)),
    appType: 'custom',
    logLevel: 'silent',
    server: { middlewareMode: true, hmr: false },
  })
  t.after(() => server.close())
  return server
}

test('taboo faces match the active list and do not replace mutated faces', async t => {
  const server = await load(t)
  const { tabooArtSuffix, withoutTabooFace } = await server.ssrLoadModule('/src/arkham/tabooArt.ts')

  assert.equal(tabooArtSuffix('c01073'), '')
  assert.equal(tabooArtSuffix('c01073', 'TabooList21'), '')
  assert.equal(tabooArtSuffix('c01073', 'TabooList22'), '_Chained')
  // The FAQ 2.5 face says +1 XP; older lists say +2 XP.
  assert.equal(tabooArtSuffix('c02108', 'TabooList20'), '')
  assert.equal(tabooArtSuffix('c02108', 'TabooList21'), '_Chained')
  assert.equal(tabooArtSuffix('c07197', 'TabooList25'), '_Unchained')
  assert.equal(tabooArtSuffix('c02026', 'TabooList16'), '')
  assert.equal(tabooArtSuffix('c02026', 'TabooList18'), '_Forbidden')
  assert.equal(tabooArtSuffix('c60233', 'TabooList23'), '')
  assert.equal(tabooArtSuffix('c60233', 'TabooList24'), '_Forbidden')
  assert.equal(tabooArtSuffix('c01073', 'TabooList25', 'Mutated25'), '_Mutated25')
  // Runic Axe's image is a customization sheet, not a card face.
  assert.equal(tabooArtSuffix('c09022', 'TabooList25'), '')
  assert.equal(withoutTabooFace('https://host/img/arkham/fr/cards/01073_Chained.avif'), 'https://host/img/arkham/fr/cards/01073.avif')
  assert.equal(withoutTabooFace('https://host/img/arkham/cards/01033_Mutated15.avif'), 'https://host/img/arkham/cards/01033_Mutated15.avif')
})

test('decoded cards use taboo faces without exposing facedown cards or altering backs', async t => {
  const server = await load(t)
  const { cardContentsDecoder, cardImage } = await server.ssrLoadModule('/src/arkham/types/Card.ts')
  const card = await cardContentsDecoder.decodeToPromise({
    id: 'card', cardCode: 'c01073', tabooList: 'TabooList25',
  })
  assert.equal(cardImage(card), 'cards/01073_Chained.avif')
  assert.equal(cardImage({ ...card, facedown: true }), 'backs/back_player.jpg')
  assert.equal(cardImage({ ...card, isFlipped: true }), 'cards/01073b.avif')
  assert.equal(cardImage({ ...card, tabooList: undefined }), 'cards/01073.avif')
})

test('a missing taboo face falls back to the normal face in the same language', async t => {
  const server = await load(t)
  const { installLocalizedImageFallback } = await server.ssrLoadModule('/src/arkham/helpers.ts')
  const originalDocument = globalThis.document
  const originalImage = globalThis.HTMLImageElement
  let onError
  class Image {
    constructor(src) { this.src = src; this.dataset = {}; this.srcset = '' }
    get currentSrc() { return this.src }
    removeAttribute() {}
  }
  globalThis.HTMLImageElement = Image
  globalThis.document = { addEventListener: (_name, listener) => { onError = listener } }
  t.after(() => { globalThis.document = originalDocument; globalThis.HTMLImageElement = originalImage })

  installLocalizedImageFallback()
  const image = new Image('https://host/img/arkham/fr/cards/01073_Chained.avif')
  onError({ target: image })
  assert.equal(image.src, 'https://host/img/arkham/fr/cards/01073.avif')
  onError({ target: image })
  assert.equal(image.src, 'https://host/img/arkham/cards/01073.avif')
})
