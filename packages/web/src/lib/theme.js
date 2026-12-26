import { useLayoutEffect, useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import { baseOf, colourOf, contrast, mix, profileTokens, readableProfile } from '../content/colours.js'
import { THEME_PALETTES } from './prompts.js'
import { useContent } from '../context/ContentContext.jsx'

/**
 * The built-in sets of colours for the website. The colours themselves are in index.css (blue) and
 * styles/themes.css, styles/theme-red.css and styles/theme-corden.css. `swatches` are the ones shown in the website editor and `bar` colours the
 * phone's address bar. Administrators add their own sets, see content/colours.js.
 */
export const THEMES = {
  blue: { name: 'Comet blue', desc: 'Navy and bright blue on white', bar: '#0052CC', swatches: ['#002B66', '#0052CC', '#D7E7FF'] },
  logo: { name: 'Logo red and yellow', desc: 'The red and yellow of your logo on warm white', bar: '#A30E14', swatches: ['#A30E14', '#CC1218', '#FFF101'] },
  red: { name: 'Comet red', desc: 'Deep red with charcoal, soft grey and white', bar: '#231C1E', swatches: ['#231C1E', '#C0142B', '#F6F4F3'] },
  corden: { name: 'CordenPharma colours', desc: 'Navy, cyan and lime green on white and ice blue, the colours of cordenpharma.com', bar: '#293E84', swatches: ['#293E84', '#009DE0', '#A6C236'] },
}

export const themeName = (look, id) => (Object.hasOwn(THEMES, id) ? THEMES[id].name : look.profiles.find((item) => item.id === id)?.name || THEMES.blue.name)

const IN_PORTAL = /^\/portal(?:\/|$)/

/**
 * The theme for a page: { base, profile }. The portal wears the colours of the website too, but there
 * a colour that is hard to read is put right first. Unknown names fall back to blue.
 */
export function themeFor(look, pathname) {
  if (Object.hasOwn(THEMES, look.theme)) return { base: look.theme, profile: null }
  const profile = look.profiles.find((item) => item.id && item.id === look.theme) || null
  return { base: profile ? baseOf(profile) : 'blue', profile: profile && IN_PORTAL.test(pathname) ? readableProfile(profile) : profile }
}

const CARD_PAIRS = ({ a, b, c, hi, tint, deep }) => [[tint, a], [tint, b], [tint, c], [deep, hi], [deep, tint]]
export const readableCard = (palette) => CARD_PAIRS(palette).every(([ink, paper]) => contrast(ink, paper) >= 4.5)

/**
 * The colours of the pop-up cards while they follow the website (look.cardsFollow, on unless it is
 * switched off): the set made for a built-in theme, or one made from an administrator's own colours.
 * Own colours that would make the words on a card hard to read give way to their built-in set.
 */
export function cardColours(look) {
  if (look.cardsFollow === false) return null
  const { base, profile } = themeFor(look, '/')
  if (!profile) return THEME_PALETTES[base]
  const c = (key) => colourOf(profile, key)
  const own = { name: profile.name, a: c('dark'), b: c('main'), c: mix(c('main'), '#000000', 0.2), hi: c('accent'), tint: c('page'), deep: c('ink') }
  return readableCard(own) ? own : THEME_PALETTES[base]
}

/** Colours the whole document, so popups outside the page follow too. */
export function SiteTheme() {
  const { look } = useContent()
  const { pathname } = useLocation()
  const portal = IN_PORTAL.test(pathname)
  const { base, profile } = useMemo(() => themeFor(look, portal ? '/portal' : '/'), [look, portal])
  useLayoutEffect(() => {
    const root = document.documentElement
    const tokens = profile ? profileTokens(profile) : {}
    root.dataset.theme = base
    root.toggleAttribute('data-own-colours', Boolean(profile))
    root.toggleAttribute('data-portal', portal)
    for (const [name, colour] of Object.entries(tokens)) root.style.setProperty(`--color-${name}`, colour)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tokens['primary-deeper'] || THEMES[base].bar)
    return () => { for (const name of Object.keys(tokens)) root.style.removeProperty(`--color-${name}`) }
  }, [base, profile, portal])
  return null
}
