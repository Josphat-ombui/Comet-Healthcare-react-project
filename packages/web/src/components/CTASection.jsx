import { useContent } from '../context/ContentContext.jsx'
import ClosingBand from './ClosingBand.jsx'

// The shared band at the end of the homepage and inner pages. It is edited once,
// on the Home page.
export default function CTASection() {
  const { badge, title, highlight, lead, ...rest } = useContent().site.home.finalCta
  return <ClosingBand {...rest} titleId="cta-title" eyebrow={badge} title={`${title} ${highlight}`} body={lead} art="tablets" />
}
