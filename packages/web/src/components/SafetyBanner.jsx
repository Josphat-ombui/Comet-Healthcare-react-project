import { ShieldAlert } from 'lucide-react'
import { useContent } from '../context/ContentContext.jsx'
import Button from './ui/Button.jsx'

/** Leads people from other pages to the side effect and product problem form. */
export default function SafetyBanner() {
  const { banner } = useContent().site.safety
  return (
    <section className="py-10 lg:py-12" aria-labelledby="safety-banner-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 border-l-4 border-primary bg-primary-50 p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <ShieldAlert size={28} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
            <div>
              <h2 id="safety-banner-title" className="text-xl font-semibold text-ink">{banner.title}</h2>
              <p className="mt-1 leading-relaxed text-slate">{banner.body}</p>
            </div>
          </div>
          <Button cta={banner.button} className="shrink-0">{banner.button.label}</Button>
        </div>
      </div>
    </section>
  )
}
