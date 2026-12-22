import ScienceArt from '../components/ScienceArt.jsx'
import { Mail } from 'lucide-react'
import PageHero from '../components/PageHero.jsx'
import PhotoGrid from '../components/PhotoGrid.jsx'
import PhotoPanel from '../components/PhotoPanel.jsx'
import SectionReveal from '../components/SectionReveal'
import CTASection from '../components/CTASection'
import { useContent } from '../context/ContentContext.jsx'
import Photo from '../components/ui/Photo.jsx'
import PageSections, { Section } from '../components/PageSections.jsx'
import usePageMeta from '../lib/usePageMeta.js'

export default function Team() {
  const { team } = useContent().site
  const { hero, members } = team

  usePageMeta(team.seo)

  return (
    <PageSections page="team">
      <Section id="hero"><PageHero art="carbon" content={hero} /></Section>

      <Section id="members">
      <section className="relative isolate overflow-clip py-20 lg:py-28">
        <ScienceArt kind="helix" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionReveal>
            <div className="text-center mb-16">
              <span className="eyebrow">{members.eyebrow}</span>
              <h2 className="text-3xl md:text-4xl font-bold text-ink mt-3 font-heading">{members.title}</h2>
              <p className="text-slate mt-4 max-w-2xl mx-auto">
                {members.lead}
              </p>
            </div>
          </SectionReveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {members.items.map((member, i) => (
              <SectionReveal key={`${member.name}-${i}`} delay={i * 50}>
                <div className="lift lift-line group bg-white rounded-2xl hover:shadow-card-hover transition-all duration-300 border border-mist overflow-hidden">
                  <div className="aspect-[4/3] overflow-hidden bg-primary-100">
                    <Photo src={member.image} alt={member.name} sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw" className="h-full w-full object-cover object-top transition-transform duration-700 ease-out-strong group-hover:scale-105" />
                  </div>
                  <div className="p-6 text-center">
                    <h3 className="text-lg font-bold text-ink font-heading leading-tight">{member.name}</h3>
                    <p className="text-primary text-sm font-medium mt-1">{member.role}</p>
                    <p className="text-slate text-xs mt-3 leading-relaxed">{member.bio}</p>
                    {member.email && <a
                      href={`mailto:${member.email}`}
                      className="inline-flex items-center gap-1.5 text-primary hover:text-primary-light text-xs font-medium mt-4 transition-colors"
                    >
                      <Mail size={12} /> {member.email}
                    </a>}
                  </div>
                </div>
              </SectionReveal>
            ))}
          </div>
        </div>
      </section>

      </Section>

      <Section id="leadership"><PhotoPanel id="leadership" art="lattice" content={team.leadership} muted /></Section>
      <Section id="floor"><PhotoGrid id="across-the-site" art="tablets" content={team.floor} /></Section>
      <Section id="finalCta"><CTASection /></Section>
    </PageSections>
  )
}
