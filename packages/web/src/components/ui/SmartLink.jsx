import { Link as RouterLink } from 'react-router-dom'

/**
 * Link whose destination can be edited: a page, a section on the page, or a
 * full web, email or phone address. With `cta` (`{ label, to }`) it disappears
 * when the label is empty, so clearing a button's text removes the button.
 */
export function Link({ to, cta, children, ...rest }) {
  if (cta && !cta.label) return null
  const target = (cta ? cta.to : to) || '/'
  if (/^https?:/i.test(target)) return <a href={target} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>
  if (/^(?:#|mailto:|tel:)/i.test(target)) return <a href={target} {...rest}>{children}</a>
  return <RouterLink to={target} {...rest}>{children}</RouterLink>
}
