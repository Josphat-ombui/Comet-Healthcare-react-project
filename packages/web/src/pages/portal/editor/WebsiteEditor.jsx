import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, CloudOff, Eye, LoaderCircle, Menu, PenLine, Redo2, Undo2 } from 'lucide-react'
import Button from '../../../components/ui/Button.jsx'
import Alert, { Spinner } from '../../../components/ui/Alert.jsx'
import { contentProblems, getAt, isObject, setAt } from '../../../content/model.js'
import { useAuth } from '../../../context/AuthContext.jsx'
import { useContent } from '../../../context/ContentContext.jsx'
import { useToast } from '../../../context/ToastContext.jsx'
import { carryOver, listChanges, matchClick } from './changes.js'
import Dashboard from './Dashboard.jsx'
import { ConflictDialog, HistoryDialog, PublishDialog } from './Dialogs.jsx'
import { EditorContext } from './Fields.jsx'
import PhotoLibrary from './PhotoLibrary.jsx'
import PlaceEditor from './PlaceEditor.jsx'
import Preview from './Preview.jsx'
import { findPlace, findSection, itemTitle, locate, previewUrl } from './places.js'
import SideMenu, { MenuDrawer } from './SideMenu.jsx'
import { useSiteEditor } from './useSiteEditor.js'

const SAVE_STATES = {
  saved: [CheckCircle2, 'Draft saved', 'text-white/85'],
  waiting: [LoaderCircle, 'Saving…', 'text-white/85'],
  saving: [LoaderCircle, 'Saving…', 'text-white/85'],
  failed: [CloudOff, 'Not saved. Try again', 'text-white'],
  conflict: [CloudOff, 'Not saved', 'text-white'],
}

function SaveState({ state, onRetry }) {
  const [Glyph, label, tone] = SAVE_STATES[state]
  const inside = <><Glyph size={16} aria-hidden="true" className={/ing$/.test(state) ? 'animate-spin' : ''} /> <span className={state === 'failed' ? '' : 'sr-only md:not-sr-only'}>{label}</span></>
  return state === 'failed'
    ? <button type="button" onClick={onRetry} className={`inline-flex min-h-11 items-center gap-2 px-2 text-sm font-semibold underline ${tone}`}>{inside}</button>
    : <span role="status" className={`inline-flex items-center gap-2 px-2 text-sm ${tone}`}>{inside}</span>
}

export default function WebsiteEditor() {
  const { user } = useAuth()
  const { push } = useToast()
  const editor = useSiteEditor()
  const { content, published, update, change, undo, redo, save } = editor
  const [params, setParams] = useSearchParams()
  const [focus, setFocus] = useState(null) // { path }
  const [item, setItem] = useState(null) // Path of the list entry that is open.
  const [triedTheme, tryTheme] = useState(null) // Colour profile that is open, shown only in the preview.
  const [dialog, setDialog] = useState(null) // publish | history | photos
  const [pane, setPane] = useState('edit') // On phones only one side fits: edit | preview
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState('') // Path of the field that is being used.

  const place = findPlace(params.get('page'))
  const only = place?.sections.length === 1 ? place.sections[0] : null
  const section = findSection(place, params.get('section')) || only

  // After a click in the preview the page stays where it is.
  const [still, setStill] = useState(false)

  const open = useCallback((placeId, sectionId, fromPreview = false) => {
    setStill(fromPreview)
    setFocus(null)
    setActive('')
    setMenuOpen(false)
    setPane('edit')
    setParams(Object.fromEntries([['page', placeId], ['section', sectionId]].filter(([, value]) => value)))
  }, [setParams])

  /** Open the form that holds the content at `path` and put the cursor there. */
  const openPath = useCallback((path, from = null, fromPreview = false) => {
    const found = from || locate(path)
    if (!found) return
    setStill(fromPreview)
    setPane('edit')
    setParams({ page: found.place.id, section: found.section.id })
    setFocus({ path })
    setActive(path)
  }, [setParams])

  // A click in the preview. Pages can share a block, so stay on the page that was clicked.
  const latest = useRef(content)
  latest.current = content
  const pick = useCallback(({ section: clicked, texts, src, alt }) => {
    const [pageId, sectionId] = clicked.split('.')
    if (pageId === 'profile') {
      const index = latest.current.experts.profiles.items.findIndex((person) => person.slug === sectionId)
      const found = matchClick(latest.current, `experts.profiles.items.${index}`, { texts, src, alt })
      openPath(found || `experts.profiles.items.${index}.name`, null, true)
      return
    }
    const clickedPlace = findPlace(pageId)
    const clickedSection = findSection(clickedPlace, sectionId || pageId)
    if (!clickedSection) return
    // A pop-up card names itself, because cards can share words.
    const inside = clicked.startsWith(`${clickedSection.path}.`) ? clicked : clickedSection.path
    const found = matchClick(latest.current, inside, { texts, src, alt })
    if (!found) open(clickedPlace.id, clickedSection.id, true)
    else openPath(found, found.startsWith(`${clickedSection.path}.`) ? { place: clickedPlace, section: clickedSection } : null, true)
  }, [open, openPath])

  // ---- what the preview shows
  const personPath = focus?.path?.startsWith('experts.profiles.items.') ? focus.path : ''
  const url = place && content ? previewUrl(place, section, content, personPath) : '/'
  const card = section?.path === 'popups.prompts' && item?.startsWith('popups.prompts.items.') ? item : null
  const target = card || (section && (!section.extra || place.id === 'popups') ? `${place.id}.${section.id}` : ['menu', 'footer'].includes(place?.id) ? place.id : null)
  const show = useMemo(() => ({ url, section: target, still }), [url, target, still])

  // The words or photo of the field in use are marked in the preview.
  const activeValue = active && content ? getAt(content, active) : ''
  const field = useMemo(() => ({ field: active, value: typeof activeValue === 'string' ? activeValue : isObject(activeValue) ? String(itemTitle(activeValue) || '') : '', section: target }), [active, activeValue, target])

  // The editor wears the chosen colours at once.
  const { tryLook } = useContent()
  const look = content?.look
  useLayoutEffect(() => {
    if (!look) return undefined
    tryLook(look)
    return () => tryLook(null)
  }, [look, tryLook])

  const previewed = useMemo(() => (triedTheme ? setAt(content, 'look.theme', triedTheme) : content), [content, triedTheme])

  const commit = useCallback((path, before, after) => {
    const { count } = carryOver(setAt(latest.current, path, after), path, before)
    if (!count) return
    change((current) => carryOver(current, path, before).content, path)
    push(count === 1 ? 'Also changed in 1 other place that showed the old one.' : `Also changed in ${count} other places that showed the old one.`, 'info')
  }, [change, push])

  useEffect(() => {
    const onKey = (event) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || dialog) return
      const key = event.key.toLowerCase()
      if (key !== 'z' && key !== 'y' && key !== 's') return
      event.preventDefault()
      if (key === 's') save()
      else if (key === 'y' || event.shiftKey) redo()
      else undo()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dialog, redo, save, undo])

  useEffect(() => {
    const previous = document.title
    document.title = 'Website editor | Comet Healthcare'
    return () => { document.title = previous }
  }, [])

  const closeDialog = useCallback(() => setDialog(null), [])
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const problems = useMemo(() => (content ? contentProblems(content) : []), [content])
  const groups = useMemo(() => (content ? listChanges(published, content) : []), [content, published])
  const count = groups.reduce((sum, group) => sum + group.items.length, 0)
  const changedPlaces = useMemo(() => new Set(groups.map((group) => group.place)), [groups])
  const context = useMemo(() => ({ content, update, commit, focus, problems, onItem: setItem, onOpened: setActive, tryTheme }), [content, update, commit, focus, problems])

  if (!content) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream p-6">
        {editor.loadError
          ? <div className="grid max-w-md gap-4"><Alert type="error">{editor.loadError}</Alert><Button onClick={editor.load}>Try again</Button></div>
          : <Spinner label="Opening your website…" />}
      </div>
    )
  }

  const back = (home = false) => {
    if (section && !only && !home) open(place.id)
    else open()
  }
  const showDialog = (name) => { setMenuOpen(false); setDialog(name) }
  const menu = <SideMenu placeId={place?.id} changed={changedPlaces} onOpen={(id) => open(id)} onPhotos={() => showDialog('photos')} onHistory={() => showDialog('history')} />
  const tool = 'inline-flex h-11 w-11 shrink-0 items-center justify-center text-white hover:bg-white/15 disabled:opacity-40 disabled:hover:bg-transparent'

  return (
    <EditorContext.Provider value={context}>
      <div className="flex h-dvh flex-col bg-white">
        <header className="on-dark relative z-40 flex shrink-0 items-center gap-1 bg-primary-deeper px-1.5 py-1.5 text-white max-[16rem]:flex-wrap sm:gap-2 sm:px-3">
          <button type="button" onClick={() => setMenuOpen(true)} aria-label="Menu" className={`${tool} ${place ? 'xl:hidden' : 'lg:hidden'}`}><Menu size={21} aria-hidden="true" /></button>
          <Link to="/portal/admin" className="inline-flex min-h-11 shrink-0 items-center gap-2 px-2.5 text-sm font-semibold hover:bg-white/15 max-sm:hidden"><ArrowLeft size={17} aria-hidden="true" /> Dashboard</Link>
          <p className="min-w-0 flex-1 truncate px-1 font-semibold max-sm:text-sm">Website editor</p>
          <SaveState state={editor.saving} onRetry={save} />
          <button type="button" onClick={undo} disabled={!editor.canUndo} aria-label="Undo" title="Undo" className={tool}><Undo2 size={20} aria-hidden="true" /></button>
          <button type="button" onClick={redo} disabled={!editor.canRedo} aria-label="Redo" title="Redo" className={tool}><Redo2 size={20} aria-hidden="true" /></button>
          {editor.unpublished
            ? <Button variant="onDeep" onClick={() => setDialog('publish')} className="!px-3 sm:!px-5">Publish <span className="max-sm:sr-only">{count === 1 ? '1 change' : `${count} changes`}</span></Button>
            : <span className="inline-flex min-h-12 items-center border border-white/35 px-3 text-sm font-semibold text-white sm:px-5">All published</span>}
        </header>

        <div className="flex min-h-0 flex-1">
          <aside className={`relative hidden w-60 shrink-0 overflow-y-auto border-r border-mist bg-white ${place ? 'xl:block' : 'lg:block'}`}>{menu}</aside>
          {place ? (
            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
              <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(22rem,26rem)_1fr]">
                <div
                  onFocus={(event) => { const at = event.target.closest('[data-field]')?.dataset.field; if (at) setActive(at) }}
                  className={`relative min-h-0 overflow-y-auto border-r border-mist bg-white lg:block ${pane === 'edit' ? '' : 'hidden'}`}
                >
                  <PlaceEditor place={place} section={section} content={content} published={published} update={update} onOpenSection={(id) => open(place.id, id)} onBack={back} />
                </div>
                <div className={`min-h-0 lg:block ${pane === 'preview' ? '' : 'hidden'}`}>
                  <Preview content={previewed} show={show} field={field} name={[place.label, section && !only && section.label].filter(Boolean).join(' › ')} onPick={pick} />
                </div>
              </div>
              <div className="grid shrink-0 grid-cols-2 border-t border-mist bg-white lg:hidden" role="group" aria-label="Edit or preview">
                {[['edit', 'Edit', PenLine], ['preview', 'Preview', Eye]].map(([id, label, Glyph]) => (
                  <button key={id} type="button" aria-pressed={pane === id} onClick={() => setPane(id)} className={`inline-flex min-h-14 items-center justify-center gap-2 text-sm font-semibold ${pane === id ? 'bg-primary text-white' : 'text-slate'}`}><Glyph size={18} aria-hidden="true" /> {label}</button>
                ))}
              </div>
            </div>
          ) : (
            <div className="relative min-w-0 flex-1 overflow-y-auto">
              <Dashboard content={content} groups={groups} firstName={user?.firstName} onOpen={open} onPath={openPath} onPublish={() => setDialog('publish')} />
            </div>
          )}
        </div>
        <MenuDrawer open={menuOpen} onClose={closeMenu}>
          <Link to="/portal/admin" className="flex min-h-12 items-center gap-3 border-b border-mist px-5 text-sm font-semibold text-primary sm:hidden"><ArrowLeft size={17} aria-hidden="true" /> Dashboard</Link>
          {menu}
        </MenuDrawer>
      </div>

      <PublishDialog
        open={dialog === 'publish'}
        onClose={closeDialog}
        content={content}
        published={published}
        onPath={openPath}
        onDiscard={() => change(published)}
        onPublish={async () => {
          await editor.publish()
          push('Published. Visitors will see it within a minute.')
        }}
      />
      <HistoryDialog
        open={dialog === 'history'}
        onClose={closeDialog}
        live={editor.live}
        onRestore={(next) => {
          // An older version never takes away colour profiles made since.
          const kept = content.look.profiles.filter((profile) => !next.look.profiles.some((item) => item.id === profile.id))
          change(setAt(next, 'look.profiles', [...next.look.profiles, ...kept]))
          push('Loaded. Look it over, then press Publish.')
        }}
      />
      <PhotoLibrary open={dialog === 'photos'} onClose={closeDialog} />
      <ConflictDialog open={editor.saving === 'conflict'} onReload={editor.load} />
    </EditorContext.Provider>
  )
}

