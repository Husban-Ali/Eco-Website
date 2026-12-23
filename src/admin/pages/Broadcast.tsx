import { useState, type FormEvent } from 'react'

import { api } from '../api'
import type { Audience } from '../types'
import { errorText } from '../format'
import { Icon, PageHeader, Segmented, useToast } from '../ui'

const TITLE_MAX = 120
const BODY_MAX = 240

const AUDIENCES: { value: Audience; label: string }[] = [
  { value: 'all', label: 'Everyone' },
  { value: 'farmers', label: 'Farmers' },
  { value: 'landowners', label: 'Landowners' },
]

export default function Broadcast() {
  const toast = useToast()
  const [audience, setAudience] = useState<Audience>('all')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [sending, setSending] = useState(false)
  const [last, setLast] = useState<string | null>(null)

  const valid = title.trim().length >= 2 && body.trim().length >= 2
  const audienceLabel = AUDIENCES.find((a) => a.value === audience)?.label.toLowerCase() ?? 'everyone'
  const who = audience === 'all' ? 'user' : audience === 'farmers' ? 'farmer' : 'landowner'

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!valid) return
    if (!confirming) {
      setConfirming(true)
      return
    }
    setSending(true)
    try {
      const res = await api.broadcast(audience, title.trim(), body.trim())
      const count = res?.recipients ?? 0
      setLast(`Sent to ${count} ${count === 1 ? 'person' : 'people'} (${audienceLabel}).`)
      toast('Announcement sent')
      setTitle('')
      setBody('')
    } catch (err) {
      toast(errorText(err), 'error')
    } finally {
      setSending(false)
      setConfirming(false)
    }
  }

  return (
    <div className="page">
      <PageHeader title="Broadcast" subtitle="Send one announcement to every phone: weather warnings, spray advice, app news." />
      <div className="broadcast">
        <form className="card broadcast-form" onSubmit={submit}>
          <div className="field">
            <span>Send to</span>
            <Segmented value={audience} options={AUDIENCES} onChange={(v) => { setAudience(v); setConfirming(false) }} />
          </div>
          <label className="field">
            <span>Title</span>
            <input value={title} maxLength={TITLE_MAX} onChange={(e) => { setTitle(e.target.value); setConfirming(false) }} placeholder="Heavy rain expected this week" />
            <small className="counter">{title.length}/{TITLE_MAX}</small>
          </label>
          <label className="field">
            <span>Message</span>
            <textarea
              rows={4}
              value={body}
              maxLength={BODY_MAX}
              onChange={(e) => { setBody(e.target.value); setConfirming(false) }}
              placeholder="Hold off spraying until Friday and clear the drains around your fields."
            />
            <small className="counter">{body.length}/{BODY_MAX}</small>
          </label>
          {last ? <p className="form-ok">{last}</p> : null}
          <div className="broadcast-actions">
            {confirming ? <span className="warn">This goes to every {who} right away. Send?</span> : <span />}
            <div>
              {confirming ? (
                <button type="button" className="btn btn-ghost" onClick={() => setConfirming(false)}>
                  Cancel
                </button>
              ) : null}
              <button className={`btn ${confirming ? 'btn-danger' : 'btn-primary'}`} disabled={!valid || sending}>
                {sending ? 'Sending…' : confirming ? 'Yes, send now' : 'Send announcement'}
              </button>
            </div>
          </div>
        </form>

        <aside className="phone-preview" aria-label="Preview">
          <p className="muted">Preview on a phone</p>
          <div className="phone">
            <div className="phone-notch" />
            <div className="push">
              <span className="push-icon">
                <Icon name="leaf" size={16} />
              </span>
              <div>
                <div className="push-top">
                  <strong>EcoFarm</strong>
                  <span>now</span>
                </div>
                <b>{title.trim() || 'Your title'}</b>
                <p>{body.trim() || 'Your message shows here.'}</p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
