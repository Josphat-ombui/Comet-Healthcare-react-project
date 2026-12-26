import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import SafetyNet from '../src/components/SafetyNet.jsx'

const Broken = ({ message }) => { throw new Error(message) }
const GONE = 'Failed to fetch dynamically imported module: /assets/ChatPanel-old.js'
let reload

beforeEach(() => {
  sessionStorage.clear()
  reload = vi.fn()
  vi.stubGlobal('location', { ...window.location, reload })
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('safety net', () => {
  it('starts fresh once when a new version replaced the files of an open page', () => {
    render(<SafetyNet at="/"><Broken message={GONE} /></SafetyNet>)
    expect(reload).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('button')).toBeNull()
    cleanup()
    render(<SafetyNet at="/"><Broken message={GONE} /></SafetyNet>)
    expect(reload).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy()
  })

  it('does not reload for another fault, and recovers on the next page', () => {
    const { rerender } = render(<SafetyNet at="/a"><Broken message="No name" /></SafetyNet>)
    expect(reload).not.toHaveBeenCalled()
    expect(screen.getByText('This page did not load properly.')).toBeTruthy()
    rerender(<SafetyNet at="/b"><p>Fine</p></SafetyNet>)
    expect(screen.getByText('Fine')).toBeTruthy()
  })

  it('hides a broken extra without touching the page', () => {
    render(<><p>The page</p><SafetyNet at="/" quiet><Broken message="No name" /></SafetyNet></>)
    expect(screen.getByText('The page')).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull()
  })
})
