import ScienceArt from './art/ScienceArt.jsx'
import { stepDrawing } from '../lib/drawingFor.js'
import { Block, Figure, Head, wrap } from './ui/Layout.jsx'

/**
 * Photos with a name and a line underneath. On phones they become a swipeable row, so a page
 * never turns into a long stack of pictures. `numbered` shows them as steps, all of one size, each with the drawing of its machine.
 */
export default function PhotoGrid({ content, id, numbered = false, muted = false, art }) {
  const titleId = `${id}-title`
  const List = numbered ? 'ol' : 'ul'
  const mix = numbered ? 'lg:gap-x-8 lg:gap-y-14' : `photo-mix ${content.items.length % 2 ? 'photo-mix-odd' : ''}`
  return (
    <Block id={id} labelledBy={titleId} tone={muted ? 'tint' : 'white'}>
      <div className={wrap}>
        <Head id={titleId} eyebrow={content.eyebrow} title={content.title} lead={content.lead} art={art} />
        <List aria-labelledby={titleId} className={`photo-row mt-10 lg:mt-14 ${mix}`}>
          {content.items.map((item, i) => (
            <li key={i}>
              <Figure src={item.image} alt={item.alt} ratio={numbered ? 'aspect-[3/2]' : 'aspect-[3/2] lg:aspect-auto lg:h-[24rem]'} sizes="(min-width: 1024px) 700px, (min-width: 640px) 50vw, 82vw" />
              {numbered && stepDrawing(item.title) && <ScienceArt kind={stepDrawing(item.title)} className="art-step-of mt-5" />}
              <h3 className="mt-4 flex gap-3 text-lg font-semibold leading-snug sm:text-xl">
                {numbered && <span className="tabular-nums text-primary">{i + 1}</span>}
                {item.title}
              </h3>
              <p className="soft mt-1.5 max-w-md leading-relaxed">{item.desc}</p>
            </li>
          ))}
        </List>
      </div>
    </Block>
  )
}
