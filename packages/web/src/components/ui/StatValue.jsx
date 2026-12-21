import AnimatedCounter from '../home/AnimatedCounter.jsx'

/** Counts up to the number in an edited figure such as "20+" or "100%"; other text is shown as it is. */
export default function StatValue({ value = '' }) {
  const match = /^(\D*)(\d+)(\D*)$/.exec(value.replace(/(\d),(?=\d{3})/g, '$1'))
  if (!match) return <span>{value}</span>
  return <AnimatedCounter prefix={match[1]} value={Number(match[2])} suffix={match[3]} />
}
