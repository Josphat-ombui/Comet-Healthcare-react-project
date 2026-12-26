import { useRef, useState } from 'react'
import { Block, Figure, Head, Points, TextLink, wrap } from './ui/Layout.jsx'

/**
 * Several stories behind a list of names: beside them on a computer, above them on a phone.
 * Arrow keys, Home and End move between the names. An item has tabLabel, title, body, bullets,
 * proof, image and action.
 */
export default function TabbedStory({ id, prefix, titleId, content, label }) {
  const { items } = content
  const [activeIndex, setActiveIndex] = useState(0)
  const tabRefs = useRef([])
  const selectedIndex = items[activeIndex] ? activeIndex : 0

  if (!items.length) return null

  function handleKeyDown(event, index) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    let next = null

    if (step) next = (index + step + items.length) % items.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = items.length - 1

    if (next === null) return
    event.preventDefault()
    setActiveIndex(next)
    requestAnimationFrame(() => tabRefs.current[next]?.focus())
  }

  return (
    <Block id={id} labelledBy={titleId} tone={content.tone}>
      <div className={wrap}>
        <Head id={titleId} eyebrow={content.eyebrow} title={content.title} lead={content.lead} art={content.art} />
        <div className="mt-10 grid gap-x-8 gap-y-6 lg:mt-14 lg:grid-cols-12">
          <div role="tablist" aria-label={label || content.eyebrow} className="flex flex-col border-t border-ink/15 lg:col-span-4 lg:self-start">
            {items.map((item, i) => {
              const selected = i === selectedIndex
              return (
                <button
                  key={i}
                  ref={(node) => { tabRefs.current[i] = node }}
                  type="button"
                  role="tab"
                  id={`${prefix}-tab-${i}`}
                  aria-controls={`${prefix}-panel-${i}`}
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveIndex(i)}
                  onKeyDown={(event) => handleKeyDown(event, i)}
                  className={`relative cursor-pointer border-b border-ink/15 py-3.5 pl-5 pr-3 text-left transition-colors before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-primary before:transition-opacity lg:py-5 ${selected ? 'before:opacity-100' : 'text-slate before:opacity-0 hover:text-ink'}`}
                >
                  <span className="block text-lg font-semibold leading-snug lg:text-xl">{item.tabLabel}</span>
                  {item.summary && <span className="mt-1 hidden text-[0.9375rem] leading-snug text-slate lg:block">{item.summary}</span>}
                </button>
              )
            })}
          </div>

          <div className="lg:col-span-8">
            {items.map((item, i) => {
              const panel = { id: `${prefix}-panel-${i}`, role: 'tabpanel', 'aria-labelledby': `${prefix}-tab-${i}` }
              if (i !== selectedIndex) return <div key={i} hidden {...panel} />
              return (
                <div key={i} {...panel} tabIndex={0} className="motion-safe:animate-fade">
                  <Figure src={item.image || content.image} alt={item.image ? item.imageAlt : content.imageAlt} caption={item.kicker || content.badge} ratio="aspect-[3/2] lg:aspect-[2/1]" sizes="(min-width: 1024px) 820px, 100vw" />
                  <div className="mt-7 grid gap-x-8 gap-y-6 lg:grid-cols-2">
                    <h3 className="text-2xl font-semibold leading-tight sm:text-3xl lg:col-span-2">{item.title}</h3>
                    <div>
                      <p className="soft leading-relaxed sm:text-[1.0625rem]">{item.body}</p>
                      <TextLink cta={item.action} className="mt-6" />
                    </div>
                    {item.bullets?.length > 0 && <Points items={item.bullets} />}
                    {item.proof && <p className="self-start border-l-4 border-primary pl-5 text-lg font-semibold leading-snug">{item.proof}</p>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </Block>
  )
}
