import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { useContent } from '../context/ContentContext.jsx'

/** Home (and About us, with `about`), then the current page. */
export default function Breadcrumb({ current, about = false }) {
  const { menu } = useContent().site
  const parents = [[menu.homeCrumb, '/'], ...(about ? [[menu.aboutCrumb, '/about']] : [])]
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate">
      {parents.map(([label, to]) => (
        <span key={to} className="contents">
          <Link to={to} className="tap transition-colors hover:text-primary">{label}</Link>
          <ChevronRight size={13} aria-hidden="true" className="text-primary/50" />
        </span>
      ))}
      <span aria-current="page" className="text-primary">{current}</span>
    </nav>
  )
}
