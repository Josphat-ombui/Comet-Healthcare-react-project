import { describe, it, expect, afterEach, beforeEach } from 'vitest'
import { render, screen, cleanup, fireEvent, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App.jsx'
import { DEFAULT_SITE_CONTENT } from '../src/content/index.js'
import { contentLeaves } from '../src/content/model.js'

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function showModal() { this.open = true }
  HTMLDialogElement.prototype.close = function close() {
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
})
afterEach(cleanup)

const EXPECTED_PORTRAITS = {
  "Dr. Peter Ochieng' Asingo": '/images/team/peter-asingo.jpg',
  'Dr. George Wafula': '/images/team/george-wafula.png',
  'Mr. Bramwel Wambua': '/images/team/bramwel-wambua.jpg',
  'Mr. Peter Ngossi': '/images/team/peter-ngossi.jpg',
  'Mr. Julius Mala': '/images/team/julius-mala.jpg',
  'Eng. Josphat Ombui': '/images/team/josphat-ombui.jpg',
  'Mr. Ben Nyarondia': '/images/team/ben-nyarondia.png',
  'Christopher Musembi': '/images/team/christopher-musembi.jpg',
}

const people = DEFAULT_SITE_CONTENT.experts.profiles.items

async function open(path, heading) {
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
  await screen.findByRole('heading', { name: heading, level: 1 }, { timeout: 30000 })
}
const names = (region) => within(region).getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)

describe('Our Leadership and Our Team', () => {
  it('shows everyone once, with only a photo, name and job title', async () => {
    await open('/team', /our leadership and team/i)
    const leaders = screen.getByRole('region', { name: 'Our Leadership' })
    const team = screen.getByRole('region', { name: 'Our Team' })
    expect(names(leaders)).toEqual(people.filter((person) => person.leader).map((person) => person.name))
    expect(names(team)).toEqual(people.filter((person) => !person.leader).map((person) => person.name))
    for (const person of people) {
      const card = screen.getByRole('button', { name: person.name }).closest('article')
      expect(card.textContent).toBe(person.name + person.title)
      expect(card.querySelector('img')).toHaveAttribute('src', EXPECTED_PORTRAITS[person.name])
    }
  })

  it('opens the rest of the profile and closes it again', async () => {
    await open('/team', /our leadership and team/i)
    const [person] = people
    fireEvent.click(screen.getByRole('button', { name: person.name }))
    const dialog = screen.getByRole('dialog', { name: person.name })
    expect(within(dialog).getByRole('heading', { name: person.name })).toHaveFocus()
    expect(dialog).toHaveTextContent(person.bio)
    expect(within(dialog).getByRole('link', { name: /book/i })).toHaveAttribute('href', `/book/${person.slug}`)
    expect(within(dialog).getByRole('link', { name: 'Contact' })).toHaveAttribute('href', `/contact?to=${person.slug}#message`)
    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('keeps old links to people working', async () => {
    await open('/experts', /meet the team, ready to consult/i)
  })
})

describe('wording', () => {
  it('never calls people experts or specialists, or shows a staff email address', () => {
    const leaves = contentLeaves(DEFAULT_SITE_CONTENT).filter(([, value]) => typeof value === 'string')
    expect(leaves.filter(([, value]) => /\b(?:expert|specialist)s?\b/i.test(value))).toEqual([])
    const publicAddresses = ['global.email', 'safety.contact.email']
    // An example inside a box, like you@company.com, is nobody's address.
    expect(leaves.filter(([path, value]) => /@/.test(value) && !publicAddresses.includes(path) && !path.endsWith('.placeholder'))).toEqual([])
  })
})
