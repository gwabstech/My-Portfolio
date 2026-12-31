import { useEffect } from 'react'

export const SITE_ORIGIN = 'https://www.gwabs.com.ng'

export function buildCanonicalUrl(pathname = '/') {
  const withoutQueryOrHash = String(pathname || '/').split(/[?#]/)[0]
  let clean = withoutQueryOrHash.trim()
  if (!clean.startsWith('/')) clean = `/${clean}`
  if (clean === '/index.html') clean = '/'
  if (clean.length > 1) clean = clean.replace(/\/+$/, '')
  return `${SITE_ORIGIN}${clean || '/'}`
}

export function setCanonicalUrl(pathname = '/') {
  if (typeof document === 'undefined') return ''
  const href = buildCanonicalUrl(pathname)

  let link = document.head.querySelector('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }
  link.setAttribute('href', href)

  let ogUrl = document.head.querySelector('meta[property="og:url"]')
  if (!ogUrl) {
    ogUrl = document.createElement('meta')
    ogUrl.setAttribute('property', 'og:url')
    document.head.appendChild(ogUrl)
  }
  ogUrl.setAttribute('content', href)

  return href
}

export function useCanonical(pathname) {
  useEffect(() => {
    setCanonicalUrl(pathname)
  }, [pathname])
}

export function useNoIndex(enabled = true) {
  useEffect(() => {
    if (!enabled || typeof document === 'undefined') return undefined
    let meta = document.head.querySelector('meta[name="robots"]')
    const existed = Boolean(meta)
    const prev = meta ? meta.getAttribute('content') : null
    if (!meta) {
      meta = document.createElement('meta')
      meta.setAttribute('name', 'robots')
      document.head.appendChild(meta)
    }
    meta.setAttribute('content', 'noindex, nofollow')
    return () => {
      if (!existed && meta.parentNode) {
        meta.parentNode.removeChild(meta)
      } else if (existed && prev !== null) {
        meta.setAttribute('content', prev)
      } else if (existed) {
        meta.removeAttribute('content')
      }
    }
  }, [enabled])
}

export function useDocumentTitle(title) {
  useEffect(() => {
    const prev = document.title
    document.title = title ? `${title} · GWABS Technology` : 'GWABS Technology Limited'
    return () => { document.title = prev }
  }, [title])
}
