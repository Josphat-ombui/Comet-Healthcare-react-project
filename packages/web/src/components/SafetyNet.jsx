import { Component } from 'react'
import { Spinner } from './ui/Alert.jsx'

const RELOADED = 'comet.reloaded'
// What browsers say when a part of the site is gone, as each new version replaces the last one's files.
const OLD_VERSION = /dynamically imported module|importing a module script|unable to preload css|mime type/i

/** One fresh start brings the new version. Never twice in a row, so a real fault cannot loop. */
function startFresh() {
  try {
    if (Date.now() - Number(sessionStorage.getItem(RELOADED)) < 60_000) return false
    sessionStorage.setItem(RELOADED, String(Date.now()))
  } catch {
    return false
  }
  window.location.reload()
  return true
}

/** Keeps the rest of the website standing when one part of it cannot be shown. */
export default class SafetyNet extends Component {
  state = { failed: false, reloading: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    if (OLD_VERSION.test(error?.message) && startFresh()) this.setState({ reloading: true })
  }

  componentDidUpdate(previous) {
    // Another page may work well.
    if (this.state.failed && previous.at !== this.props.at) this.setState({ failed: false, reloading: false })
  }

  render() {
    const { failed, reloading } = this.state
    if (!failed) return this.props.children
    if (this.props.quiet) return null
    return (
      <div role="status" className="flex min-h-[70vh] flex-col items-center justify-center gap-5 px-6 text-center text-slate">
        {reloading && <Spinner label="Loading…" />}
        {!reloading && (
          <>
            <p>This page did not load properly.</p>
            <button type="button" onClick={() => window.location.reload()} className="btn btn-primary">Try again</button>
          </>
        )}
      </div>
    )
  }
}
