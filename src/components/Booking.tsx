import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowRight, ArrowUpRight, CalendarDays, Check, Clipboard, Download, Gamepad2, Mail, Users } from 'lucide-react'
import { bookingActivities, email } from '../content'
import { Kicker } from './MotionElements'

function dateFieldMinimum() {
  const now = new Date()
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-')
}

export default function Booking({ activity, select }: { activity: string; select: (activity: string) => void }) {
  const [prepared, setPrepared] = useState<{ activity: string; text: string } | null>(null)
  const draft = prepared?.activity === activity ? prepared.text : ''
  const [status, setStatus] = useState('')
  const summary = useRef<HTMLTextAreaElement>(null)
  const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const entry = (field: string) => String(formData.get(field) || '').trim()
    const notes = entry('notes')
    const draftDate = new Date(entry('date') + 'T12:00:00')
    const preferredDate = new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(draftDate)
    const details = [
      'Vibe Gaming session enquiry', '', 'Activity: ' + entry('activity'),
      'Preferred date: ' + preferredDate, 'Preferred time: ' + entry('time'),
      'Players: ' + entry('players'), '', 'Name: ' + entry('name'), 'Email: ' + entry('email'),
    ]
    if (notes) details.push('', 'Notes: ' + notes)
    setPrepared({ activity: entry('activity'), text: details.join('\n') })
    setStatus('')
    requestAnimationFrame(() => summary.current?.focus())
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(draft)
      setStatus('Enquiry copied.')
    } catch {
      summary.current?.select()
      setStatus('Text selected. Use your device’s copy command.')
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([draft], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'vibe-gaming-enquiry.txt'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <section id="booking" className="booking-section section" aria-labelledby="booking-title">
      <div className="shell booking-layout">
        <div className="booking-copy">
          <Kicker>PLAN YOUR VISIT</Kicker>
          <h2 className="display" id="booking-title">BOOK YOUR<br /><em>SESSION.</em></h2>
          <p>Choose your experience, pick a preferred time and tell us who’s coming.</p>
          <div className="booking-guide">
            <span><Gamepad2 size={19} /> Pick your experience</span>
            <span><CalendarDays size={18} /> Choose a preferred date and time</span>
            <span><Users size={19} /> Plan for your group</span>
          </div>
        </div>
        <div className="booking-panel">
          <form onSubmit={prepare} onChange={() => { if (prepared) { setPrepared(null); setStatus('') } }}>
            <h3>Session enquiry</h3>
            <p className="form-intro">{hasEmail ? 'Prepare an enquiry to send by email. The venue will need to confirm availability.' : 'Prepare a draft to copy or download. Online enquiries are awaiting venue contact details.'}</p>
            <div className="form-grid">
              <label className="field-wide">Gaming activity
                <select name="activity" value={activity} required onChange={(event) => select(event.target.value)}>
                  <option value="" disabled>Select an experience</option>
                  {bookingActivities.map((option) => <option key={option}>{option}</option>)}
                </select>
              </label>
              <label>Preferred date <input name="date" type="date" min={dateFieldMinimum()} required /></label>
              <label>Preferred time <input name="time" type="time" required /></label>
              <label>Number of players <input name="players" type="number" inputMode="numeric" min="1" step="1" defaultValue="2" required /></label>
              <label>Your name <input name="name" type="text" placeholder="Full name" autoComplete="name" maxLength={120} pattern=".*\S.*" required /></label>
              <label className="field-wide">Email address <input name="email" type="email" placeholder="you@example.com" autoComplete="email" maxLength={254} required /></label>
              <label className="field-wide">Anything else? <span className="field-optional">Optional</span><textarea name="notes" placeholder="Tell us about your group or event" rows={2} maxLength={1000} /></label>
            </div>
            <button type="submit" className="action action-solid enquiry-submit">Prepare enquiry <ArrowRight size={18} /></button>
          </form>
          {draft && <div className="enquiry-draft">
            <label htmlFor="enquiry-summary"><Check size={18} /> Enquiry draft ready</label>
            <p>Your draft is ready to share. Availability is pending confirmation by the venue.</p>
            <textarea ref={summary} id="enquiry-summary" rows={7} value={draft} readOnly />
            <div className="draft-actions">
              <button type="button" className="action action-outline" onClick={copy}><Clipboard size={16} /> Copy draft</button>
              <button type="button" className="action action-outline" onClick={download}><Download size={16} /> Download</button>
              {hasEmail && <a className="action action-solid" href={'mailto:' + email + '?subject=Vibe%20Gaming%20session%20enquiry&body=' + encodeURIComponent(draft)}><Mail size={16} /> Open email <ArrowUpRight size={14} /></a>}
            </div>
            <span className="draft-status" role="status">{status}</span>
          </div>}
        </div>
      </div>
    </section>
  )
}
