import { useEffect, useState } from 'react'

import { api, QUESTIONS_CHANGED, type QuestionFilter } from '../api'
import { useAsync, useDebounced } from '../hooks'
import type { Question } from '../types'
import { en, errorText, fmtDateTime, roleLabel, statusTone, timeAgo } from '../format'
import { Avatar, Badge, ConfirmButton, Empty, ErrorNote, PageHeader, Pagination, SearchBox, Segmented, useToast } from '../ui'

const ANSWER_MAX = 2000
const FILTERS: { value: QuestionFilter; label: string }[] = [
  { value: 'open', label: 'Open' },
  { value: 'answered', label: 'Answered' },
  { value: 'closed', label: 'Closed' },
  { value: '', label: 'All' },
]

export default function Questions() {
  const [status, setStatus] = useState<QuestionFilter>('open')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const q = useDebounced(search)

  const list = useAsync(() => api.questions({ status, search: q, page, limit: 20 }), [status, q, page])


  // Keep a question selected on wide screens so the inbox never looks empty.
  useEffect(() => {
    const items = list.data?.items
    if (!items?.length) return
    if (!selectedId || !items.some((i) => i.id === selectedId)) {
      if (window.matchMedia('(min-width: 1100px)').matches) setSelectedId(items[0].id)
    }
  }, [list.data, selectedId])

  const replaceItem = (next: Question) => {
    if (!list.data) return
    window.dispatchEvent(new Event(QUESTIONS_CHANGED))
    const stillMatches = !status || next.status === status
    const { items, meta } = list.data
    list.setData(
      stillMatches
        ? { items: items.map((i) => (i.id === next.id ? next : i)), meta }
        : { items: items.filter((i) => i.id !== next.id), meta: { ...meta, total: Math.max(0, meta.total - 1) } },
    )
  }

  return (
    <div className="page page-wide">
      <PageHeader title="Expert inbox" subtitle="Farmers ask about their leaf scans here. Your answer reaches their phone as a notification." />
      <div className="toolbar">
        <Segmented value={status} options={FILTERS} onChange={(v) => { setStatus(v); setPage(1) }} />
        <SearchBox value={search} onChange={(v) => { setSearch(v); setPage(1) }} placeholder="Search questions" />
      </div>

      <div className={`inbox ${selectedId ? 'has-selection' : ''}`}>
        <section className="card inbox-list">
          {list.error ? <ErrorNote message={list.error} onRetry={list.reload} /> : null}
          {list.loading && !list.data ? <p className="muted pad">Loading questions…</p> : null}
          {list.data && list.data.items.length === 0 ? (
            <Empty
              title={status === 'open' ? 'No open questions' : 'Nothing here'}
              text={status === 'open' ? 'Every farmer has an answer. New questions show up here.' : undefined}
            />
          ) : null}
          <ul>
            {list.data?.items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={`inbox-item ${item.id === selectedId ? 'is-active' : ''}`}
                  onClick={() => setSelectedId(item.id)}
                >
                  {item.imageUrl ? <img src={item.imageUrl} alt="" loading="lazy" /> : null}
                  <div>
                    <div className="inbox-meta">
                      <strong>{item.asker?.fullName ?? 'Farmer'}</strong>
                      <span>{timeAgo(item.createdAt)}</span>
                    </div>
                    <p>{item.question}</p>
                    <div className="inbox-tags">
                      <Badge tone={statusTone(item.status)}>{item.status}</Badge>
                      {item.disease ? <span className="muted">{en(item.disease)}</span> : null}
                    </div>
                  </div>
                </button>
              </li>
            ))}
          </ul>
          <Pagination meta={list.data?.meta} onPage={setPage} />
        </section>

        <section className="card inbox-detail">
          {selectedId ? (
            <QuestionDetail key={selectedId} id={selectedId} onBack={() => setSelectedId(null)} onChange={replaceItem} />
          ) : (
            <Empty title="Pick a question" text="Select a question on the left to read it and reply." />
          )}
        </section>
      </div>
    </div>
  )
}

function QuestionDetail({ id, onBack, onChange }: { id: string; onBack: () => void; onChange: (q: Question) => void }) {
  const toast = useToast()
  const detail = useAsync(() => api.question(id), [id])
  const [answer, setAnswer] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    if (detail.data?.answer) setAnswer(detail.data.answer)
  }, [detail.data?.answer])

  if (detail.error) return <ErrorNote message={detail.error} onRetry={detail.reload} />
  const q = detail.data
  if (!q) return <p className="muted pad">Loading…</p>

  const send = async () => {
    setSending(true)
    try {
      const next = await api.answerQuestion(q.id, answer.trim())
      detail.setData(next)
      onChange(next)
      toast('Answer sent to the farmer')
    } catch (err) {
      toast(errorText(err), 'error')
    } finally {
      setSending(false)
    }
  }

  const close = async () => {
    try {
      const next = await api.closeQuestion(q.id)
      detail.setData(next)
      onChange(next)
      toast('Question closed')
    } catch (err) {
      toast(errorText(err), 'error')
    }
  }

  const trimmed = answer.trim()
  const canSend = trimmed.length >= 2 && trimmed.length <= ANSWER_MAX && trimmed !== (q.answer ?? '')

  return (
    <div className="question">
      <button type="button" className="btn btn-ghost btn-small back-btn" onClick={onBack}>
        ← Back to list
      </button>
      <header className="question-head">
        <Avatar user={q.asker} size={44} />
        <div>
          <strong>{q.asker?.fullName ?? 'Farmer'}</strong>
          <span className="muted">
            {q.asker ? roleLabel(q.asker.role) : ''} · {fmtDateTime(q.createdAt)}
          </span>
        </div>
        <Badge tone={statusTone(q.status)}>{q.status}</Badge>
      </header>

      <blockquote className="question-text">{q.question}</blockquote>

      {q.imageUrl || q.disease ? (
        <div className="scan-box">
          {q.imageUrl ? (
            <a href={q.imageUrl} target="_blank" rel="noreferrer">
              <img src={q.imageUrl} alt="Leaf photo from the scan" />
            </a>
          ) : null}
          <dl>
            <div>
              <dt>Crop</dt>
              <dd>{en(q.crop)}</dd>
            </div>
            <div>
              <dt>Model result</dt>
              <dd>{en(q.disease, 'Not attached')}</dd>
            </div>
            {q.confidence !== null ? (
              <div>
                <dt>Confidence</dt>
                <dd>{Math.round(q.confidence * (q.confidence <= 1 ? 100 : 1))}%</dd>
              </div>
            ) : null}
          </dl>
        </div>
      ) : (
        <p className="muted">No leaf scan was attached to this question.</p>
      )}

      {q.status === 'closed' ? (
        q.answer ? (
          <div className="answer-done">
            <span className="muted">Answer{q.answeredBy ? ` by ${q.answeredBy.fullName}` : ''} · closed</span>
            <p>{q.answer}</p>
          </div>
        ) : (
          <p className="muted">This question was closed without an answer.</p>
        )
      ) : (
        <div className="answer-box">
          <label className="field">
            <span>{q.answer ? 'Your answer (editing sends it again)' : 'Your answer'}</span>
            <textarea
              rows={7}
              value={answer}
              maxLength={ANSWER_MAX}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="What is wrong with the leaf, what to do today, and what to spray or avoid."
            />
          </label>
          <div className="answer-actions">
            <span className="muted">
              {q.answeredBy && q.answeredAt ? `Answered by ${q.answeredBy.fullName}, ${timeAgo(q.answeredAt)}` : `${trimmed.length}/${ANSWER_MAX}`}
            </span>
            <div>
              {q.status === 'open' ? <ConfirmButton label="Close" confirmLabel="Close without answer?" tone="ghost" onConfirm={close} /> : null}
              <button type="button" className="btn btn-primary" disabled={!canSend || sending} onClick={send}>
                {sending ? 'Sending…' : q.answer ? 'Update answer' : 'Send answer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
