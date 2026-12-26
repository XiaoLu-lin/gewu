/* 单页应用的标题与分享描述：路由切换时同步到 document.head。 */

const BASE_TITLE = '格物 · 亲手拨动知识'
const BASE_DESC = '格物 —— 面向小学 / 初中 / 高中的可视化互动学习平台，亲手拨动公式，而不是死记硬背。'

function setMeta(key: string, content: string) {
  const attr = key.startsWith('og:') ? 'property' : 'name'
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

export function setPageMeta(title?: string, description?: string) {
  const nextTitle = title ? `${title} · 格物` : BASE_TITLE
  const nextDesc = description || BASE_DESC
  document.title = nextTitle
  setMeta('description', nextDesc)
  setMeta('og:title', nextTitle)
  setMeta('og:description', nextDesc)
}
