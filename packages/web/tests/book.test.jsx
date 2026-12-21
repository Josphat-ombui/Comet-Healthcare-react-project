import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App.jsx'
import { DEFAULT_SITE_CONTENT } from '../src/content/index.js'

const PROVIDERS = [
  {
    id: 'provider-1',
    slug: 'dr-peter-asingo',
    name: 'Legacy demo placeholder',
    title: 'Old title',
    specialty: 'Old specialty',
    location: 'Elsewhere',
    image: '/images/legacy/portrait.jpg',
    rating: 1,
    reviewsCount: 1,
    yearsExperience: 1,
    active: true,
  },
  {
    id: 'provider-2',
    slug: 'dr-george-wafula',
    name: 'Another placeholder',
    title: 'Old title',
    specialty: 'Old specialty',
    location: 'Elsewhere',
    image: '/images/legacy/portrait-2.jpg',
    rating: 1,
    reviewsCount: 1,
    yearsExperience: 1,
    active: true,
  },
]

const profiles = DEFAULT_SITE_CONTENT.experts.profiles.items.map((person) => (
  person.slug === 'dr-peter-asingo' ? { ...person, image: '/api/content/photos/peter' } : person
))

const SITE = {
  experts: { profiles: { items: profiles } },
  book: {
    seo: {
      title: 'Book a Comet Specialist',
      description: 'CMS booking description.',
    },
    hero: {
      eyebrow: 'Consult a specialist',
      title: 'Book a Comet specialist',
      lead: 'CMS-led introduction to Comet consultations.',
      image: '/api/content/photos/exterior',
    },
    assurances: { items: [
      { icon: 'shieldcheck', value: '20+', label: 'Years of GMP practice' },
      { icon: 'users', value: '8', label: 'Senior specialists' },
      { icon: 'clock', value: '30 min', label: 'Focused sessions' },
      { icon: 'file', value: 'Written', label: 'Follow-up notes' },
    ] },
    wizard: { types: ['CDMO consultation', 'Regulatory consultation', 'General consultation'] },
    process: { items: [
      { title: 'Choose the right specialist', desc: 'Match your question to the right discipline.' },
      { title: 'Pick a live slot', desc: 'Availability comes from our scheduling system.' },
      { title: 'Confirm and prepare', desc: 'Get a reference and share a short brief.' },
    ] },
    trust: {
      eyebrow: 'Why Comet',
      title: 'Guidance from inside the plant',
      lead: 'CMS trust section: advice grounded in an active GMP facility.',
      image: '/api/content/photos/story',
      points: [
        { icon: 'building', title: 'Grounded in a real plant', desc: 'Advice from active production teams.' },
        { icon: 'shieldcheck', title: 'Quality is the baseline', desc: 'Every conversation starts with patient safety.' },
        { icon: 'globe', title: 'Built for East Africa', desc: 'We understand local regulatory pathways.' },
      ],
    },
    topics: { items: [
      {
        icon: 'flask',
        title: 'CDMO & manufacturing',
        desc: 'Formulation, scale-up and contract manufacturing.',
        specialist: 'christopher-musembi',
        image: '/api/content/photos/production',
      },
      {
        icon: 'file',
        title: 'Regulatory & registration',
        desc: 'PPB and East African dossier strategy.',
        specialist: 'dr-peter-asingo',
        image: '/images/gallery/DSC_0481.jpg',
      },
    ] },
    faq: { expectPoints: [
      'A focused 30-minute conversation about your question.',
      'A short written summary with proposed next steps.',
    ], items: [
      {
        question: 'How long is a consultation?',
        answer: 'CMS answer: sessions are 30 minutes and include written follow-up.',
      },
    ] },
  },
}

const SLOTS = [
  { start: '09:00', end: '09:30', available: true },
  { start: '09:30', end: '10:00', available: false },
]

function json(payload, ok = true) {
  return { ok, status: ok ? 200 : 500, json: async () => payload }
}

function renderBook(path = '/book') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  )
}

describe('Book page', () => {
  let fetchMock

  beforeEach(() => {
    localStorage.clear()
    fetchMock = vi.fn(async (input) => {
      const url = String(input)

      if (url === '/api/content/site') return json({ changes: SITE, version: 1 })
      if (url === '/api/providers?pageSize=50') {
        return json({ items: PROVIDERS, total: PROVIDERS.length })
      }
      if (url.includes('/slots?date=')) return json({ slots: SLOTS })

      const profileMatch = url.match(/^\/api\/providers\/([^/?]+)$/)
      if (profileMatch) {
        const provider = PROVIDERS.find((item) => item.slug === profileMatch[1])
        if (provider) return json({ provider, schedules: [] })
        return json({ error: 'Not found' }, false)
      }

      throw new Error(`Unexpected fetch in Book test: ${url}`)
    })
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('renders CMS-backed guidance using edited photos', async () => {
    const { container } = renderBook()

    await screen.findByRole(
      'heading',
      { name: 'Book a Comet specialist', level: 1 },
      { timeout: 30000 }
    )
    expect(screen.getByText('CMS-led introduction to Comet consultations.')).toBeInTheDocument()
    expect(document.title).toBe('Book a Comet Specialist | Comet Healthcare')

    // The informative sections are present, not just the scheduling widget.
    expect(screen.getByRole('heading', { name: 'Start with the outcome you need' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Book your consultation' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'A clear path from question to next step' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Guidance from inside the plant' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'A useful conversation, not a sales call' })).toBeInTheDocument()
    expect(screen.getByText('How long is a consultation?')).toBeInTheDocument()
    expect(screen.getByText('CMS answer: sessions are 30 minutes and include written follow-up.')).toBeInTheDocument()

    expect(screen.getByRole('img', { name: 'Comet Healthcare manufacturing facility in Machakos' }))
      .toHaveAttribute('src', '/api/content/photos/exterior')
    expect(container.querySelector('img[src="/api/content/photos/production"]')).toBeInTheDocument()
    expect(container.querySelector('img[src="/api/content/photos/story"]')).toBeInTheDocument()

    // Provider API records are shown with the people's details from the website editor.
    const portrait = await screen.findByAltText(
      "Portrait of Dr. Peter Ochieng' Asingo",
      {},
      { timeout: 10000 }
    )
    expect(portrait).toHaveAttribute('src', '/api/content/photos/peter?size=small')
    expect(screen.queryByText('Legacy demo placeholder')).not.toBeInTheDocument()
  })

  it('loads a deep-linked specialist portrait and live slots from the API', async () => {
    renderBook('/book/dr-peter-asingo')

    await screen.findByRole(
      'heading',
      { name: 'Book a Comet specialist', level: 1 },
      { timeout: 30000 }
    )
    const portrait = await screen.findByAltText(
      "Portrait of Dr. Peter Ochieng' Asingo",
      {},
      { timeout: 10000 }
    )
    expect(portrait).toHaveAttribute('src', '/api/content/photos/peter?size=small')

    expect(
      await screen.findByRole(
        'heading',
        { name: "Dr. Peter Ochieng' Asingo", level: 3 },
        { timeout: 10000 }
      )
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('button', { name: '09:00' }, { timeout: 10000 })
    ).toBeInTheDocument()

    expect(fetchMock).toHaveBeenCalledWith('/api/providers/dr-peter-asingo', expect.anything())
    expect(
      fetchMock.mock.calls.some(([url]) => String(url).startsWith('/api/providers/dr-peter-asingo/slots?date='))
    ).toBe(true)
  })
})
