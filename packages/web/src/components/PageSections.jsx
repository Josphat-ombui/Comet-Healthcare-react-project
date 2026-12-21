import { Children, Fragment } from 'react'
import { useContent } from '../context/ContentContext.jsx'
import { IS_PREVIEW } from '../lib/preview.js'
import SectionNav from './ui/SectionNav.jsx'

/** Marks one editable block of a page. `id` is its key in the page's content. */
export function Section({ children }) {
  return children
}

/** The ids of a page's sections in display order. New sections keep their original place. */
export function orderSections(ids, order) {
  const known = order.filter((id) => ids.includes(id))
  const result = [...known]
  ids.forEach((id, i) => {
    if (known.includes(id)) return
    const previous = ids.slice(0, i).reverse().find((other) => result.includes(other))
    result.splice(previous ? result.indexOf(previous) + 1 : 0, 0, id)
  })
  return result
}

/**
 * Renders a page's sections in the order chosen in the website editor and
 * leaves out the hidden ones. The first section always stays at the top.
 * With `nav`, sections that have a menu name get an "On this page" link.
 */
export default function PageSections({ page, nav = false, children }) {
  const { site } = useContent()
  const { hidden, order } = site.layout[page]
  const [first, ...rest] = Children.toArray(children)
  const byId = new Map(rest.map((child) => [child.props.id, child]))
  const shown = orderSections([...byId.keys()], order).filter((id) => byId.get(id).props.fixed || !hidden.includes(id))

  const wrap = (child) => (IS_PREVIEW
    ? <div key={child.props.id} data-edit={`${page}.${child.props.id}`}>{child}</div>
    : <Fragment key={child.props.id}>{child}</Fragment>)

  const links = nav
    ? shown
        .map((id) => ({ id: byId.get(id).props.anchor || id, label: site[page][id].navLabel }))
        .filter((link) => link.label)
    : []

  return (
    <>
      {wrap(first)}
      {links.length > 0 && <SectionNav sections={links} />}
      {shown.map((id) => wrap(byId.get(id)))}
    </>
  )
}
