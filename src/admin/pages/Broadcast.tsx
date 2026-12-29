import { useState, type FormEvent } from 'react'

import { api } from '../api'
import { useAsync } from '../hooks'
import type { Announcement, Audience } from '../types'
import { errorText, timeAgo, type Tone } from '../format'
import { Badge, ConfirmButton, Empty, ErrorNote, Icon, PageHeader, Pagination, Segmented, useToast } from '../ui'

const TITLE_MAX = 120
const BODY_MAX = 240

const AUDIENCES: { value: Audience; label: string }[] = [
  { value: 'all', label: 'Everyone' },
  { value: 'farmers', label: 'Farmers' },
  { value: 'landowners', label: 'Landowners' },
]

const AUDIENCE_TONE: Record<Audience, Tone> = { all: 'green', farmers: 'blue', landowners: 'amber' }

export default function Broadcast() {
  const toast = useToast()
  const [audience, setAudience] = useState<Audience>('all')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [sending, setSending] = useState(false)
  const [last, setLast] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const history = useAsync(() => api.announcements({ page, limit: 10 }), [page])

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
      if (page === 1) history.reload()
      else setPage(1)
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

      <section className="card history">
        <div className="card-head">
          <h2>Sent announcements</h2>
          <span className="muted">Farmers see these in the app's News section</span>
        </div>
        {history.error ? <ErrorNote message={history.error} onRetry={history.reload} /> : null}
        {history.data && history.data.items.length === 0 ? <Empty title="Nothing sent yet" text="Announcements you send show up here." /> : null}
        {history.data?.items.length ? (
          <ul>
            {history.data.items.map((a) => (
              <HistoryItem key={a.id} item={a} onRemoved={history.reload} />
            ))}
          </ul>
        ) : null}
        <Pagination meta={history.data?.meta} onPage={setPage} />
      </section>
    </div>
  )
}

function HistoryItem({ item, onRemoved }: { item: Announcement; onRemoved: () => void }) {
  const toast = useToast()
  const label = AUDIENCES.find((a) => a.value === item.audience)?.label ?? item.audience

  const remove = async () => {
    try {
      await api.removeAnnouncement(item.id)
      toast('Announcement removed from the app')
      onRemoved()
    } catch (err) {
      toast(errorText(err), 'error')
    }
  }

  return (
    <li>
      <div>
        <strong>{item.title}</strong>
        <p>{item.body}</p>
        <div className="history-meta">
          <Badge tone={AUDIENCE_TONE[item.audience]}>{label}</Badge>
          <span>
            {item.recipients ?? 0} {item.recipients === 1 ? 'person' : 'people'}
          </span>
          {item.createdBy ? <span>by {item.createdBy.fullName}</span> : null}
          <span>{timeAgo(item.createdAt)}</span>
        </div>
      </div>
      <ConfirmButton label="Remove" confirmLabel="Yes, remove" tone="ghost" icon="trash" onConfirm={remove} />
    </li>
  )
}
