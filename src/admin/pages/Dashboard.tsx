import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import { api } from '../api'
import { useAsync } from '../hooks'
import { en, fmtNumber, roleLabel, statusTone, timeAgo } from '../format'
import { Badge, ErrorNote, PageHeader, UserCell } from '../ui'
import ModelPanel from './ModelPanel'

const SERIES = [
  { key: 'scans', label: 'Leaf scans', color: '#16803C' },
  { key: 'signups', label: 'Sign-ups', color: '#2C6CB0' },
  { key: 'jobPosts', label: 'Job posts', color: '#C27C0E' },
] as const

const shortDay = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })

export default function Dashboard() {
  const { data: stats, error, loading, reload } = useAsync(() => api.stats(), [])

  if (error) return <ErrorNote message={error} onRetry={reload} />

  const t = stats?.totals
  const diseasedShare = t && t.scans ? Math.round((t.diseasedScans / t.scans) * 100) : 0
  const maxDisease = Math.max(1, ...(stats?.topDiseases.map((d) => d.count) ?? [1]))
  const appsTotal = stats?.applicationsByStatus.reduce((sum, a) => sum + a.count, 0) ?? 0

  return (
    <div className="page">
      <PageHeader
        title="Dashboard"
        subtitle="Everything happening across EcoFarm, in Pakistan time."
        actions={
          <button type="button" className="btn btn-ghost" onClick={reload} disabled={loading}>
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
        }
      />

      <section className="kpis">
        <Kpi label="Users" value={t?.users} note={t ? `${t.farmers} farmers · ${t.landowners} landowners${t.experts ? ` · ${t.experts} experts` : ''}` : ''} />
        <Kpi label="Leaf scans" value={t?.scans} note={t ? `${diseasedShare}% found a disease` : ''} />
        <Kpi label="Job posts" value={t?.jobPosts} note={t ? `${t.openJobPosts} open · ${t.applications} applications` : ''} />
        <Kpi label="Community" value={t?.communityPosts} note={t ? `${t.comments} comments` : ''} />
        <Kpi
          label="Open questions"
          value={t?.openQuestions}
          note={t?.openQuestions ? <Link to="/admin/questions">Answer now →</Link> : 'Inbox is clear'}
          highlight={!!t?.openQuestions}
        />
      </section>

      <section className="card chart-card">
        <div className="card-head">
          <h2>Last 30 days</h2>
          <span className="muted">Daily activity</span>
        </div>
        <div className="chart">
          {stats ? (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={stats.daily} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  {SERIES.map((s) => (
                    <linearGradient key={s.key} id={`g-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={s.color} stopOpacity={0.22} />
                      <stop offset="100%" stopColor={s.color} stopOpacity={0} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid stroke="#E7ECE8" vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={(d: string) => shortDay.format(new Date(d))}
                  tick={{ fontSize: 12, fill: '#6B7A70' }}
                  axisLine={false}
                  tickLine={false}
                  minTickGap={24}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#6B7A70' }} axisLine={false} tickLine={false} />
                <Tooltip
                  labelFormatter={(d) => shortDay.format(new Date(String(d)))}
                  contentStyle={{ borderRadius: 10, border: '1px solid #E2E8E4', fontSize: 13 }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 13 }} />
                {SERIES.map((s) => (
                  <Area
                    key={s.key}
                    type="monotone"
                    dataKey={s.key}
                    name={s.label}
                    stroke={s.color}
                    strokeWidth={2}
                    fill={`url(#g-${s.key})`}
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="skeleton chart-skeleton" />
          )}
        </div>
      </section>

      <ModelPanel model={stats?.model} />

      <div className="grid-3">
        <section className="card">
          <div className="card-head">
            <h2>Top diseases found</h2>
            <Link to="/admin/scans">All scans</Link>
          </div>
          {stats && stats.topDiseases.length === 0 ? <p className="muted">No diseased scans yet.</p> : null}
          <ul className="bars">
            {stats?.topDiseases.map((d) => (
              <li key={d.label}>
                <div className="bar-label">
                  <span>
                    {en(d.disease, d.label)} <em>{en(d.crop, '')}</em>
                  </span>
                  <strong>{d.count}</strong>
                </div>
                <div className="bar">
                  <span style={{ width: `${(d.count / maxDisease) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <div className="card-head">
            <h2>Applications</h2>
            <span className="muted">{fmtNumber(appsTotal)} total</span>
          </div>
          {stats && appsTotal === 0 ? <p className="muted">No applications yet.</p> : null}
          <ul className="status-list">
            {appsTotal > 0 && stats?.applicationsByStatus.map((a) => (
              <li key={a.key}>
                <Badge tone={statusTone(a.key)}>{a.key}</Badge>
                <div className="bar">
                  <span style={{ width: `${appsTotal ? (a.count / appsTotal) * 100 : 0}%` }} />
                </div>
                <strong>{a.count}</strong>
              </li>
            ))}
          </ul>
          {t ? (
            <dl className="mini-stats">
              <div>
                <dt>Conversations</dt>
                <dd>{fmtNumber(t.conversations)}</dd>
              </div>
              <div>
                <dt>Messages</dt>
                <dd>{fmtNumber(t.messages)}</dd>
              </div>
              <div>
                <dt>Blocked users</dt>
                <dd>{fmtNumber(t.blockedUsers)}</dd>
              </div>
            </dl>
          ) : null}
        </section>

        <section className="card">
          <div className="card-head">
            <h2>Newest users</h2>
            <Link to="/admin/users">All users</Link>
          </div>
          <ul className="people">
            {stats?.recentUsers.map((u) => (
              <li key={u.id}>
                <UserCell user={u} sub={`${roleLabel(u.role)} · ${timeAgo(u.createdAt)}`} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}

function Kpi({
  label,
  value,
  note,
  highlight,
}: {
  label: string
  value: number | undefined
  note: ReactNode
  highlight?: boolean
}) {
  return (
    <div className={`kpi ${highlight ? 'kpi-highlight' : ''}`}>
      <span>{label}</span>
      <strong>{value === undefined ? <span className="skeleton skeleton-num" /> : fmtNumber(value)}</strong>
      <small>{note}</small>
    </div>
  )
}
