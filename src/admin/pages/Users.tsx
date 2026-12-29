import { useState } from 'react'

import { api } from '../api'
import { useAsync, useDebounced } from '../hooks'
import type { Role, User, UserStatus } from '../types'
import { errorText, fmtDate, fmtDateTime, roleLabel, statusTone } from '../format'
import { Avatar, Badge, ConfirmButton, Drawer, Empty, ErrorNote, PageHeader, Pagination, SearchBox, Segmented, SkeletonRows, UserCell, useToast } from '../ui'

type RoleFilter = '' | 'farmer' | 'user' | 'expert' | 'admin'
type AssignableRole = Exclude<Role, 'admin'>

const ASSIGNABLE_ROLES: AssignableRole[] = ['user', 'farmer', 'expert']
type StatusFilter = '' | UserStatus

export default function Users() {
  const [role, setRole] = useState<RoleFilter>('')
  const [status, setStatus] = useState<StatusFilter>('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [openId, setOpenId] = useState<string | null>(null)
  const q = useDebounced(search)

  const list = useAsync(() => api.users({ role, status, search: q, page, limit: 20 }), [role, status, q, page])

  const patchRow = (user: User) => {
    if (list.data) list.setData({ ...list.data, items: list.data.items.map((u) => (u.id === user.id ? { ...u, ...user } : u)) })
  }

  return (
    <div className="page">
      <PageHeader title="Users" subtitle="Farmers, landowners, experts and admins. Blocking signs a user out of the app straight away." />
      <div className="toolbar">
        <Segmented
          value={role}
          onChange={(v) => { setRole(v); setPage(1) }}
          options={[
            { value: '', label: 'Everyone' },
            { value: 'farmer', label: 'Farmers' },
            { value: 'user', label: 'Landowners' },
            { value: 'expert', label: 'Experts' },
            { value: 'admin', label: 'Admins' },
          ]}
        />
        <select className="select" value={status} onChange={(e) => { setStatus(e.target.value as StatusFilter); setPage(1) }} aria-label="Status">
          <option value="">Any status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="blocked">Blocked</option>
        </select>
        <SearchBox value={search} onChange={(v) => { setSearch(v); setPage(1) }} placeholder="Search name, email or phone" />
      </div>

      <section className="card table-card">
        {list.error ? <ErrorNote message={list.error} onRetry={list.reload} /> : null}
        <table className="table">
          <thead>
            <tr>
              <th>User</th>
              <th>Role</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {list.loading && !list.data ? <SkeletonRows cols={5} /> : null}
            {list.data?.items.map((u) => (
              <tr key={u.id} className="row-link" onClick={() => setOpenId(u.id)}>
                <td>
                  <UserCell user={u} />
                </td>
                <td>{roleLabel(u.role)}</td>
                <td>{u.phone || <span className="muted">—</span>}</td>
                <td>
                  <Badge tone={statusTone(u.status)}>{u.status}</Badge>
                </td>
                <td>{fmtDate(u.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.data && list.data.items.length === 0 ? <Empty title="No users match" text="Try a different search or filter." /> : null}
        <Pagination meta={list.data?.meta} onPage={setPage} />
      </section>

      <Drawer open={!!openId} onClose={() => setOpenId(null)} title="User">
        {openId ? <UserDetailView id={openId} onChange={patchRow} /> : null}
      </Drawer>
    </div>
  )
}

function UserDetailView({ id, onChange }: { id: string; onChange: (u: User) => void }) {
  const toast = useToast()
  const detail = useAsync(() => api.user(id), [id])

  if (detail.error) return <ErrorNote message={detail.error} onRetry={detail.reload} />
  const u = detail.data
  if (!u) return <p className="muted">Loading…</p>

  const setStatus = async (status: UserStatus) => {
    try {
      const next = await api.setUserStatus(u.id, status)
      detail.setData({ ...u, ...next, counts: u.counts, lastLoginAt: u.lastLoginAt })
      onChange(next)
      toast(status === 'blocked' ? `${u.fullName} is blocked` : `${u.fullName} is active again`)
    } catch (err) {
      toast(errorText(err), 'error')
    }
  }

  const changeRole = async (role: AssignableRole) => {
    try {
      const next = await api.setUserRole(u.id, role)
      detail.setData({ ...u, ...next, counts: u.counts, lastLoginAt: u.lastLoginAt })
      onChange(next)
      toast(`${u.fullName} is now: ${roleLabel(role)}`)
    } catch (err) {
      toast(errorText(err), 'error')
    }
  }

  return (
    <div className="user-detail">
      <div className="user-hero">
        <Avatar user={u} size={64} />
        <div>
          <h3>{u.fullName}</h3>
          <p className="muted">{u.username.startsWith("@") ? u.username : `@${u.username}`}</p>
          <div className="inline-badges">
            <Badge tone="blue">{roleLabel(u.role)}</Badge>
            <Badge tone={statusTone(u.status)}>{u.status}</Badge>
            {u.isEmailVerified ? <Badge tone="green">email verified</Badge> : null}
          </div>
        </div>
      </div>

      <dl className="detail-list">
        <div>
          <dt>Email</dt>
          <dd>{u.email || '—'}</dd>
        </div>
        <div>
          <dt>Phone</dt>
          <dd>{u.phone || '—'}</dd>
        </div>
        <div>
          <dt>Language</dt>
          <dd>{u.language === 'ur' ? 'Urdu' : 'English'}</dd>
        </div>
        <div>
          <dt>Joined</dt>
          <dd>{fmtDateTime(u.createdAt)}</dd>
        </div>
        <div>
          <dt>Last sign-in</dt>
          <dd>{u.lastLoginAt ? fmtDateTime(u.lastLoginAt) : '—'}</dd>
        </div>
        {u.experience ? (
          <div>
            <dt>Experience</dt>
            <dd>{u.experience}</dd>
          </div>
        ) : null}
        {u.skills?.length ? (
          <div>
            <dt>Skills</dt>
            <dd>{u.skills.join(', ')}</dd>
          </div>
        ) : null}
        {u.bio ? (
          <div>
            <dt>Bio</dt>
            <dd>{u.bio}</dd>
          </div>
        ) : null}
      </dl>

      <div className="count-grid">
        <Count label="Job posts" value={u.counts.jobPosts} />
        <Count label="Applications" value={u.counts.applications} />
        <Count label="Leaf scans" value={u.counts.scans} />
        <Count label="Community posts" value={u.counts.communityPosts} />
        <Count label="Questions" value={u.counts.questions} />
        <Count label="Followers" value={u.followersCount} />
      </div>

      {u.role !== 'admin' ? <RoleBox current={u.role} onSave={changeRole} /> : null}

      {u.role !== 'admin' ? (
        <div className="danger-zone">
          {u.status === 'blocked' ? (
            <>
              <p>This user cannot sign in to the app.</p>
              <ConfirmButton label="Unblock user" confirmLabel="Yes, unblock" tone="primary" onConfirm={() => setStatus('active')} />
            </>
          ) : (
            <>
              <p>Blocking signs this user out everywhere and stops them signing in.</p>
              <ConfirmButton label="Block user" confirmLabel="Yes, block" onConfirm={() => setStatus('blocked')} />
            </>
          )}
        </div>
      ) : (
        <p className="muted">Admin accounts cannot be blocked from the panel.</p>
      )}
    </div>
  )
}

function RoleBox({ current, onSave }: { current: AssignableRole; onSave: (role: AssignableRole) => Promise<void> }) {
  const [role, setRole] = useState<AssignableRole>(current)
  const [busy, setBusy] = useState(false)

  const save = async () => {
    setBusy(true)
    await onSave(role)
    setBusy(false)
  }

  return (
    <div className="role-box">
      <strong>Role</strong>
      <p>Experts sign in to this panel and only see the expert inbox, where they answer farmers' questions.</p>
      <div className="role-row">
        <select className="select" value={role} onChange={(e) => setRole(e.target.value as AssignableRole)} aria-label="Role">
          {ASSIGNABLE_ROLES.map((r) => (
            <option key={r} value={r}>
              {roleLabel(r)}
            </option>
          ))}
        </select>
        <button type="button" className="btn btn-primary" disabled={busy || role === current} onClick={save}>
          {busy ? 'Saving…' : 'Change role'}
        </button>
      </div>
    </div>
  )
}

function Count({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  )
}
