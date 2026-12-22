import { Reveal } from './home/motion.jsx'

/** `Reveal` with its delay in milliseconds. */
export default function SectionReveal({ delay = 0, ...rest }) {
  return <Reveal delay={delay / 1000} {...rest} />
}
