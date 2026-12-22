import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

const send = (message) => window.parent.postMessage(message, window.location.origin)

/** Photo under the pointer, also when a caption or shade lies on top of it. */
function photoAt(event) {
  if (event.target.closest('img')) return event.target.closest('img')
  if (event.target.closest('p, h1, h2, h3, h4, li, a, button, span, figcaption, blockquote')) return null
  return document.elementsFromPoint(event.clientX, event.clientY).find((element) => element.tagName === 'IMG') || null
}

/**
 * Connects the page inside the website editor's preview to the editor: a click
 * on any word or photo opens its field, and the editor moves the page around.
 */
export default function PreviewBridge() {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  useEffect(() => {
    const onMessage = (event) => {
      if (event.origin !== window.location.origin || event.source !== window.parent) return
      if (event.data?.type !== 'comet:show') return
      const { url, section, still } = event.data
      if (url !== window.location.pathname) navigate(url)
      else if (still) return
      // The page may still be loading, so keep looking for a moment.
      let tries = 0
      const find = () => {
        const target = section && document.querySelector(`[data-edit="${CSS.escape(section)}"]`)
        if (target) {
          const element = target.firstElementChild || target
          element.scrollIntoView({ block: 'start', behavior: tries ? 'auto' : 'smooth' })
          element.classList.remove('edit-flash')
          void element.offsetWidth // Restart the highlight.
          element.classList.add('edit-flash')
        } else if (section && (tries += 1) < 40) setTimeout(find, 50)
      }
      setTimeout(find, 0)
    }

    const onClick = (event) => {
      const link = event.target.closest('a, [type="submit"]')
      if (link) {
        event.preventDefault()
        event.stopPropagation()
      }
      const holder = event.target.closest('[data-edit]')
      if (!holder) return
      const photo = photoAt(event)
      // Only the words directly inside, for titles that end in a coloured part.
      const own = [...event.target.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE).map((node) => node.data).join('').trim()
      const texts = own ? [own] : []
      for (let element = event.target; element && element !== holder; element = element.parentElement) {
        const text = element.textContent.trim()
        if (text && text.length < 5000 && text !== texts.at(-1)) texts.push(text)
      }
      send({
        type: 'comet:pick',
        url: window.location.pathname,
        section: holder.dataset.edit,
        texts: texts.slice(0, 6),
        src: photo ? photo.getAttribute('src').split('?')[0] : '',
        alt: photo ? photo.alt : '',
      })
    }
    const onSubmit = (event) => {
      event.preventDefault()
      event.stopPropagation()
    }

    window.addEventListener('message', onMessage)
    document.addEventListener('click', onClick, true)
    document.addEventListener('submit', onSubmit, true)
    document.documentElement.classList.add('edit-preview')
    return () => {
      window.removeEventListener('message', onMessage)
      document.removeEventListener('click', onClick, true)
      document.removeEventListener('submit', onSubmit, true)
    }
  }, [navigate])

  useEffect(() => send({ type: 'comet:page', url: pathname }), [pathname])

  return null
}
