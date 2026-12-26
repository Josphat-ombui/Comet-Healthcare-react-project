import { useEffect, useRef } from 'react'
import { MessagesSquare } from 'lucide-react'
import { IS_PREVIEW } from '../../lib/preview.js'
import { useAtTop } from './corner.js'

/** The button that opens the chat. `aside` hides it on phones. */
export default function ChatButton({ label, open, onOpen, aside }) {
  const [top, atTop] = useAtTop()
  const button = useRef(null)
  const wasOpen = useRef(false)

  // The keyboard returns here when the chat closes.
  useEffect(() => {
    if (wasOpen.current && !open) button.current?.focus({ preventScroll: true })
    wasOpen.current = open
  }, [open])

  const away = aside || (atTop && !IS_PREVIEW)
  return (
    <>
      <div ref={top} className="pointer-events-none absolute left-0 top-0 h-60 w-px" aria-hidden="true" />
      <div className={`fixed bottom-4 right-4 z-40 sm:bottom-5 sm:right-5 ${open ? 'invisible' : away ? 'max-sm:hidden' : 'max-sm:animate-pop'}`}>
        {/* Three soft rings, then it stays still. */}
        <span className="absolute inset-0 rounded-full bg-primary opacity-0 motion-safe:animate-ring" aria-hidden="true" />
        <button ref={button} type="button" aria-haspopup="dialog" aria-expanded={open} aria-label={label} onClick={onOpen} className="btn btn-primary relative h-14 min-w-14 px-4 shadow-pop">
          <MessagesSquare size={22} aria-hidden="true" />
          <span className="hidden sm:inline">{label}</span>
        </button>
      </div>
    </>
  )
}
