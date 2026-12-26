import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useContent } from '../context/ContentContext.jsx'
import { canonicalPath } from './navigation.js'

/**
 * Route-level SEO metadata. The server already sends each page with its own
 * title, description and address (packages/api/lib/pages.js); this keeps them
 * right while a visitor moves between pages without reloading, and restores
 * them on unmount so client-side navigation stays clean.
 */
export default function usePageMeta({ title, description, wholeTitle = false } = {}) {
  const { brand } = useContent().site.global
  const { pathname } = useLocation()
  useEffect(() => {
    if (typeof document === 'undefined') return undefined

    const tags = [
      ['meta[name="description"]', 'content', description],
      ['meta[property="og:description"]', 'content', description],
      ['meta[name="twitter:description"]', 'content', description],
      ['meta[property="og:title"]', 'content', title],
      ['meta[name="twitter:title"]', 'content', title],
    ]
    // The address keeps the website's own origin, which the server wrote into the page.
    const canonical = document.querySelector('link[rel="canonical"]')
    const origin = canonical ? new URL(canonical.getAttribute('href'), window.location.href).origin : window.location.origin
    const address = `${origin}${canonicalPath(pathname)}`
    tags.push(['link[rel="canonical"]', 'href', address], ['meta[property="og:url"]', 'content', address])

    const previousTitle = document.title
    const previous = tags.map(([selector, attribute]) => document.querySelector(selector)?.getAttribute(attribute))

    if (title) document.title = wholeTitle ? title : `${title} | ${brand}`
    tags.forEach(([selector, attribute, value]) => {
      if (value) document.querySelector(selector)?.setAttribute(attribute, value)
    })

    return () => {
      document.title = previousTitle
      tags.forEach(([selector, attribute], i) => {
        if (previous[i] != null) document.querySelector(selector)?.setAttribute(attribute, previous[i])
      })
    }
  }, [title, description, wholeTitle, brand, pathname])
}
