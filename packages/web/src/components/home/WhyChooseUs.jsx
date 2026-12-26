import Button from '../ui/Button.jsx'
import { ArtBand, Block, ColumnHead, Rows, TextLink, wrap } from '../ui/Layout.jsx'
import { Reveal } from './motion.jsx'

/** Why Comet, with the comparison set as a plain table. On phones each row stands on its own. */
export default function WhyChooseUs({ content }) {
  const { compare } = content
  return (
    <Block id="why-us" labelledBy="why-title" tone={content.tone}>
      <div className={wrap}>
        <div className="grid gap-x-8 gap-y-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <ColumnHead id="why-title" {...content} lead="" />
            <p className="soft mt-5 max-w-md text-lg leading-relaxed">{content.lead}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
              <Button cta={content.secondary} size="lg">{content.secondary.label}</Button>
              <TextLink cta={content.primary} />
            </div>
          </Reveal>
          <Rows narrow items={content.items} className="lg:col-span-7" />
        </div>

        {/* Quality in daily work: every batch between its limits. */}
        <ArtBand kind={content.art} className="mt-14 lg:mt-20" />

        <Reveal className="mt-14 lg:mt-16">
          <p className="soft text-[0.9375rem] font-medium">{compare.eyebrow}</p>
          <h3 id="compare-title" className="mt-2 text-2xl font-semibold sm:text-3xl">{compare.title}</h3>
          <p className="soft mt-2">{compare.lead}</p>
          <table aria-labelledby="compare-title" className="mt-6 w-full border-t-2 border-ink text-left max-sm:block">
            <thead className="max-sm:sr-only">
              <tr className="border-b border-ink/20">
                <th scope="col" className="w-[30%] py-3 pr-6 font-medium text-slate">{compare.areaLabel}</th>
                <th scope="col" className="w-[36%] bg-white px-6 py-3 font-semibold text-primary">{compare.cometLabel}</th>
                <th scope="col" className="px-6 py-3 font-medium text-slate">{compare.otherLabel}</th>
              </tr>
            </thead>
            <tbody className="max-sm:block">
              {compare.rows.map((row, i) => (
                <tr key={i} className="border-b border-ink/15 max-sm:block max-sm:py-5">
                  <th scope="row" className="py-5 pr-6 font-semibold max-sm:block max-sm:p-0 max-sm:text-lg">{row.feature}</th>
                  <td className="bg-white px-6 py-5 font-semibold max-sm:mt-3 max-sm:block max-sm:px-4 max-sm:py-3">
                    <span className="block text-sm font-medium text-primary sm:hidden" aria-hidden="true">{compare.cometLabel}</span>{row.comet}
                  </td>
                  <td className="soft px-6 py-5 max-sm:block max-sm:px-4 max-sm:pb-0 max-sm:pt-3">
                    <span className="block text-sm sm:hidden" aria-hidden="true">{compare.otherLabel}</span>{row.other}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {compare.note && <p className="soft mt-4 text-sm">{compare.note}</p>}
        </Reveal>
      </div>
    </Block>
  )
}
