import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { baseOf, profileTokens } from '../content/colours.js'
import { useContent } from '../context/ContentContext.jsx'

/**
 * The built-in sets of colours for the website. The colours themselves are in index.css (blue) and
 * styles/themes.css and styles/theme-red.css. `swatches` are the ones shown in the website editor and `bar` colours the
 * phone's address bar. Administrators add their own sets, see content/colours.js.
 */
export const THEMES = {
  blue: { name: 'Comet blue', desc: 'Navy and bright blue on white', bar: '#0052CC', swatches: ['#002B66', '#0052CC', '#D7E7FF'] },
  logo: { name: 'Logo red and yellow', desc: 'The red and yellow of your logo on warm white', bar: '#A30E14', swatches: ['#A30E14', '#CC1218', '#FFF101'] },
  red: { name: 'Comet red', desc: 'Deep red with charcoal, soft grey and white', bar: '#231C1E', swatches: ['#231C1E', '#C0142B', '#F6F4F3'] },
}

export const themeName = (look, id) => (Object.hasOwn(THEMES, id) ? THEMES[id].name : look.profiles.find((item) => item.id === id)?.name || THEMES.blue.name)

/**
 * The theme for a page: { base, profile }. The portal always keeps the blue one: there red means
 * deleted, cancelled or failed. Unknown names fall back to blue.
 */
export function themeFor(look, pathname) {
  if (/^\/portal(?:\/|$)/.test(pathname)) return { base: 'blue', profile: null }
  if (Object.hasOwn(THEMES, look.theme)) return { base: look.theme, profile: null }
  const profile = look.profiles.find((item) => item.id && item.id === look.theme) || null
  return { base: profile ? baseOf(profile) : 'blue', profile }
}

const OWN = { id: 'own', name: 'Own', base: 'blue', main: '#0F6B4F', accent: '#F2B705', dark: '#12302A', bright: '', tint: '', page: '#F1F7F3', line: '', ink: '#12302A', slate: '' }

/** Colours the whole document, so popups outside the page follow too. */
export function SiteTheme() {
  const { look } = useContent().site
  const asked = new URLSearchParams(window.location.search).get('theme')
  if (asked) sessionStorage.setItem('t', asked)
  const t = sessionStorage.getItem('t') || look.theme
  const { base, profile } = themeFor({ ...look, theme: t, profiles: [OWN] }, useLocation().pathname)
  useLayoutEffect(() => {
    const root = document.documentElement
    const tokens = profile ? profileTokens(profile) : {}
    root.dataset.theme = base
    root.toggleAttribute('data-own-colours', Boolean(profile))
    for (const [name, colour] of Object.entries(tokens)) root.style.setProperty(`--color-${name}`, colour)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tokens['primary-deeper'] || THEMES[base].bar)
    return () => { for (const name of Object.keys(tokens)) root.style.removeProperty(`--color-${name}`) }
  }, [base, profile])
  return null
}
