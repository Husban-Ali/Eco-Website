import { useState } from 'react'

import { api } from '../api'
import { useAsync, useDebounced } from '../hooks'
import { en, timeAgo } from '../format'
import { Badge, Empty, ErrorNote, PageHeader, Pagination, SearchBox, UserCell } from '../ui'

const pct = (n: number) => Math.round(n <= 1 ? n * 100 : n)

export default function Scans() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const q = useDebounced(search)
  const list = useAsync(() => api.scans({ search: q, page, limit: 24 }), [q, page])

  return (
    <div className="page">
      <PageHeader title="Leaf scans" subtitle="Every photo farmers checked with the disease model, newest first." />
      <div className="toolbar">
        <SearchBox value={search} onChange={(v) => { setSearch(v); setPage(1) }} placeholder="Search disease or farmer" />
      </div>
      {list.error ? <ErrorNote message={list.error} onRetry={list.reload} /> : null}
      {list.loading && !list.data ? <p className="muted">Loading scans…</p> : null}
      {list.data && list.data.items.length === 0 ? <Empty title="No scans yet" /> : null}
      <div className="scan-grid">
        {list.data?.items.map((s) => (
          <article key={s.id} className="card scan-card">
            <div className="scan-photo">
              {s.imageUrl ? <img src={s.imageUrl} alt="" loading="lazy" /> : <span className="thumb-empty" />}
              <span className="scan-conf">{pct(s.confidence)}%</span>
            </div>
            <div className="scan-info">
              <div className="scan-title">
                <strong>{!s.confident ? 'Not sure' : s.healthy ? 'Healthy' : en(s.disease, s.label ?? 'Unknown')}</strong>
                {!s.confident ? (
                  <Badge tone="grey">low confidence</Badge>
                ) : s.healthy ? (
                  <Badge tone="green">healthy</Badge>
                ) : (
                  <Badge tone={s.severity === 'high' ? 'red' : 'amber'}>{s.severity || 'disease'}</Badge>
                )}
              </div>
              <span className="muted">{en(s.crop, '')}</span>
              <UserCell user={s.user} sub={timeAgo(s.createdAt)} />
            </div>
          </article>
        ))}
      </div>
      <Pagination meta={list.data?.meta} onPage={setPage} />
    </div>
  )
}
