import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

/**
 * A window over the page, built on the browser's own dialog: it keeps the
 * keyboard inside, closes with Escape and returns to the button that opened it.
 * It also closes with a click beside it.
 */
export default function Popup({ onClose, labelledBy, className = '', children }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog.open) dialog.showModal()
  }, [])

  const close = () => ref.current.close()

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onClose={onClose}
      onClick={(event) => event.target === ref.current && close()}
      className={`m-auto max-h-[88dvh] w-[calc(100%-2rem)] animate-pop overflow-y-auto overscroll-contain rounded-3xl bg-white p-0 text-ink shadow-pop backdrop:animate-fade backdrop:bg-primary-deeper/60 backdrop:backdrop-blur-xs ${className}`}
    >
      <div className="relative">
        {children}
        <button type="button" onClick={close} aria-label="Close" className="absolute right-3 top-3 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-primary-deeper text-white transition-colors hover:bg-primary">
          <X size={20} aria-hidden="true" />
        </button>
      </div>
    </dialog>
  )
}
