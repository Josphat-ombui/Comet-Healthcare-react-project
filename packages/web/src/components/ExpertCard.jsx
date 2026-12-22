import { Link } from './ui/SmartLink.jsx'
import { MapPin, Star, ArrowRight } from 'lucide-react'
import Badge from './ui/Badge.jsx'
import { SmartImage } from './ui/SmartImage.jsx'
import { useContent } from '../context/ContentContext.jsx'

export default function ExpertCard({ expert: person, compact = false }) {
  const { site } = useContent()

  return (
    <Link
      to={`/experts/${person.slug}`}
      className={`lift lift-line card card-hover group flex flex-col overflow-hidden ${compact ? 'p-5' : 'p-6'}`}
      aria-label={`View profile of ${person.name}`}
    >
      <div className="flex items-start gap-4">
        <SmartImage
          src={person.image}
          alt={`Portrait of ${person.name}`}
          className={`rounded-xl shrink-0 overflow-hidden ${compact ? 'w-14 h-14' : 'w-16 h-16'}`}
          imgClassName="w-full h-full object-cover"
        />
        <div className="min-w-0">
          <h3 className={`font-heading font-semibold text-ink group-hover:text-primary transition-colors ${compact ? 'text-base' : 'text-lg'}`}>
            {person.name}
          </h3>
          <p className="text-sm text-slate mt-0.5 leading-snug">{person.title}</p>
          {person.specialty && <Badge tone="primary" className="mt-2">{person.specialty}</Badge>}
        </div>
      </div>

      {!compact && person.bio && (
        <p className="text-sm text-slate leading-relaxed mt-4 line-clamp-3">{person.bio}</p>
      )}

      <div className={`flex items-center justify-between ${compact ? 'mt-3' : 'mt-5'} border-t border-mist/70 pt-3.5`}>
        <div className="flex items-center gap-3 text-xs text-slate">
          {person.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin size={12} className="text-primary" aria-hidden="true" /> {person.location}
            </span>
          )}
          {person.rating && (
            <span className="inline-flex items-center gap-1">
              <Star size={12} className="text-primary fill-secondary" aria-hidden="true" />
              <strong className="text-ink">{person.rating}</strong>
            </span>
          )}
        </div>
        <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary group-hover:gap-2 transition-all">
          {site.experts.directory.cardLink} <ArrowRight size={13} aria-hidden="true" />
        </span>
      </div>
    </Link>
  )
}