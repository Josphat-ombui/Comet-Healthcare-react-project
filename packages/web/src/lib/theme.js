import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useContent } from '../context/ContentContext.jsx'

/**
 * The sets of colours an administrator can choose for the website. The colours themselves are in
 * index.css (blue) and styles/themes.css. `swatches` are the ones shown in the website editor and
 * `bar` colours the phone's address bar.
 */
export const THEMES = {
  blue: { name: 'Comet blue', desc: 'Navy and bright blue on white', bar: '#0052CC', swatches: ['#002B66', '#0052CC', '#D7E7FF'] },
  logo: { name: 'Logo red and yellow', desc: 'The red and yellow of your logo on warm white', bar: '#A30E14', swatches: ['#A30E14', '#CC1218', '#FFF101'] },
}

export const THEME_CHOICES = Object.fromEntries(Object.entries(THEMES).map(([id, { name }]) => [id, name]))

/**
 * The theme for a page. The portal always keeps the blue one: there red means deleted, cancelled or
 * failed. Unknown names fall back to blue.
 */
export const themeFor = (chosen, pathname) =>
  (/^\/portal(?:\/|$)/.test(pathname) || !Object.hasOwn(THEMES, chosen) ? 'blue' : chosen)

/** Colours the whole document, so popups outside the page follow too. */
export function SiteTheme() {
  const { look } = useContent().site
  const theme = themeFor(look.theme, useLocation().pathname)
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEMES[theme].bar)
  }, [theme])
  return null
}
