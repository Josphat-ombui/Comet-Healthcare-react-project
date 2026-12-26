import { useEffect, useState } from 'react'
import { Clock } from 'lucide-react'
import { api } from '../../../lib/api.js'

const DAYS = [[1, 'Mon'], [2, 'Tue'], [3, 'Wed'], [4, 'Thu'], [5, 'Fri'], [6, 'Sat'], [0, 'Sun']]
const NEW_PERSON = { days: '1,2,3,4,5', from: '09:00', until: '16:00' }
// Every half hour from 6:00 to 21:00.
const TIMES = Array.from({ length: 31 }, (_, i) => `${String(6 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`)

const inWords = ({ days, from, until }) => `${DAYS.filter(([day]) => days.split(',').includes(String(day))).map(([, name]) => name).join(', ')}, ${from} to ${until}`

/** The hours the booking system has for a person, or null while they are not known. */
function useCurrentHours(slug) {
  const [hours, setHours] = useState(null)
  useEffect(() => {
    if (!slug) return undefined
    let active = true
    setHours(null)
    api.get(`/providers/${slug}`).then(({ schedules = [] }) => {
      if (!active || !schedules.length) return
      const [first] = schedules
      setHours({ days: schedules.map((item) => item.dayOfWeek).sort().join(','), from: first.startTime, until: first.endTime })
    }).catch(() => {})
    return () => { active = false }
  }, [slug])
  return slug ? hours : NEW_PERSON
}

/** The days and hours when visitors can book this person. Empty means: as they are now. */
export default function BookingHours({ ref, person, problem, onChange }) {
  const current = useCurrentHours(person.slug)
  const value = { days: person.bookingDays, from: person.bookingFrom, until: person.bookingUntil }
  const own = Boolean(value.days || value.from || value.until)
  const set = (changes) => {
    const next = { ...value, ...changes }
    onChange({ bookingDays: next.days, bookingFrom: next.from, bookingUntil: next.until })
  }
  const chosen = value.days ? value.days.split(',') : []
  const toggle = (day) => set({ days: DAYS.map(([d]) => String(d)).filter((d) => (d === String(day) ? !chosen.includes(d) : chosen.includes(d))).sort().join(',') })

  return (
    <div>
      <span className="label">Hours for bookings</span>
      {!own ? (
        <>
          <p className="text-sm text-slate">{current ? `Now ${inWords(current)}.` : 'As set in the booking system.'}</p>
          <button ref={ref} type="button" onClick={() => set(current || NEW_PERSON)} className="btn btn-outline btn-sm mt-2"><Clock size={15} aria-hidden="true" /> Change the hours</button>
        </>
      ) : (
        <>
          <div role="group" aria-label="Days for bookings" className="grid grid-cols-4 gap-1 min-[24rem]:grid-cols-7">
            {DAYS.map(([day, name], i) => {
              const on = chosen.includes(String(day))
              return <button key={day} ref={i ? undefined : ref} type="button" aria-pressed={on} onClick={() => toggle(day)} className={`min-h-11 border text-sm font-semibold ${on ? 'border-primary bg-primary text-white' : 'border-mist bg-white text-slate hover:border-primary'}`}>{name}</button>
            })}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {[['from', 'From'], ['until', 'Until']].map(([key, label]) => (
              <label key={key}>
                <span className="label">{label}</span>
                <select className="select" value={value[key]} onChange={(event) => set({ [key]: event.target.value })}>
                  {!TIMES.includes(value[key]) && <option value={value[key]}>{value[key] || 'Choose'}</option>}
                  {TIMES.map((time) => <option key={time} value={time}>{time}</option>)}
                </select>
              </label>
            ))}
          </div>
          {problem
            ? <p className="field-error">{problem.message}</p>
            : <p className="field-hint">East Africa Time. Bookings that were already made stay as they are.</p>}
          <button type="button" onClick={() => set({ days: '', from: '', until: '' })} className="mt-1 min-h-11 text-sm font-semibold text-primary underline-offset-4 hover:underline">Leave the hours as they were</button>
        </>
      )}
    </div>
  )
}
