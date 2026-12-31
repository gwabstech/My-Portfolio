import { describe, it, expect, beforeEach } from 'vitest'
import { createElement } from 'react'
import fs from 'node:fs'
import path from 'node:path'
import { render } from '@testing-library/react'
import { buildCanonicalUrl, setCanonicalUrl, useNoIndex, SITE_ORIGIN } from './seo.js'
import { caseStudies } from '../data/caseStudies.js'

function NoIndexProbe({ enabled }) {
  useNoIndex(enabled)
  return null
}

describe('seo helpers', () => {
  beforeEach(() => {
    document.head.querySelectorAll('link[rel="canonical"], meta[property="og:url"], meta[name="robots"]').forEach((el) => el.remove())
  })

  it('normalizes canonical URLs across root, index.html, trailing slashes, queries, and hashes', () => {
    expect(buildCanonicalUrl('/')).toBe(`${SITE_ORIGIN}/`)
    expect(buildCanonicalUrl('')).toBe(`${SITE_ORIGIN}/`)
    expect(buildCanonicalUrl('/index.html')).toBe(`${SITE_ORIGIN}/`)
    expect(buildCanonicalUrl('/case-studies/')).toBe(`${SITE_ORIGIN}/case-studies`)
    expect(buildCanonicalUrl('/contact?service=pos')).toBe(`${SITE_ORIGIN}/contact`)
    expect(buildCanonicalUrl('/solutions#switching')).toBe(`${SITE_ORIGIN}/solutions`)
  })

  it('sets canonical link and og:url meta tag in document.head', () => {
    setCanonicalUrl('/case-studies/reconcile/')
    const canonical = document.head.querySelector('link[rel="canonical"]')
    const ogUrl = document.head.querySelector('meta[property="og:url"]')
    expect(canonical).toHaveAttribute('href', `${SITE_ORIGIN}/case-studies/reconcile`)
    expect(ogUrl).toHaveAttribute('content', `${SITE_ORIGIN}/case-studies/reconcile`)
  })

  it('toggles noindex robots meta tag via useNoIndex and cleans up on unmount', () => {
    const { unmount } = render(createElement(NoIndexProbe, { enabled: true }))
    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
    unmount()
    expect(document.head.querySelector('meta[name="robots"]')).toBeNull()
  })

  it('ships valid sitemap.xml containing root and every case study route', () => {
    const sitemapPath = path.resolve(process.cwd(), 'public/sitemap.xml')
    const xml = fs.readFileSync(sitemapPath, 'utf-8')
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>')
    expect(xml).toContain(`<loc>${SITE_ORIGIN}/</loc>`)
    expect(xml).toContain(`<loc>${SITE_ORIGIN}/solutions</loc>`)
    expect(xml).toContain(`<loc>${SITE_ORIGIN}/case-studies</loc>`)
    expect(xml).toContain(`<loc>${SITE_ORIGIN}/about</loc>`)
    expect(xml).toContain(`<loc>${SITE_ORIGIN}/contact</loc>`)
    for (const c of caseStudies) {
      expect(xml).toContain(`<loc>${SITE_ORIGIN}/case-studies/${c.slug}</loc>`)
    }
  })
})
