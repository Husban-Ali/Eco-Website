import { useState } from 'react'

import { api } from '../api'
import { useAsync, useDebounced } from '../hooks'
import { errorText, fmtDate } from '../format'
import { Badge, ConfirmButton, Empty, ErrorNote, PageHeader, Pagination, SearchBox, Segmented, SkeletonRows, UserCell, useToast } from '../ui'

type Filter = '' | 'open' | 'closed'

export default function JobPosts() {
  const toast = useToast()
  const [status, setStatus] = useState<Filter>('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const q = useDebounced(search)
  const list = useAsync(() => api.jobPosts({ status, search: q, page, limit: 20 }), [status, q, page])

  const remove = async (id: string) => {
    try {
      await api.removeJobPost(id)
      toast('Job post removed')
      list.reload()
    } catch (err) {
      toast(errorText(err), 'error')
    }
  }

  return (
    <div className="page">
      <PageHeader title="Job posts" subtitle="Work posted by landowners. Removing a post hides it from the app." />
      <div className="toolbar">
        <Segmented
          value={status}
          onChange={(v) => { setStatus(v); setPage(1) }}
          options={[
            { value: '', label: 'All' },
            { value: 'open', label: 'Open' },
            { value: 'closed', label: 'Closed' },
          ]}
        />
        <SearchBox value={search} onChange={(v) => { setSearch(v); setPage(1) }} placeholder="Search title, place or author" />
      </div>
      <section className="card table-card">
        {list.error ? <ErrorNote message={list.error} onRetry={list.reload} /> : null}
        <table className="table">
          <thead>
            <tr>
              <th>Job</th>
              <th>Posted by</th>
              <th>Applications</th>
              <th>Status</th>
              <th>Posted</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {list.loading && !list.data ? <SkeletonRows cols={6} /> : null}
            {list.data?.items.map((job) => (
              <tr key={job.id}>
                <td>
                  <div className="media-cell">
                    {job.imageUrl ? <img src={job.imageUrl} alt="" loading="lazy" /> : <span className="thumb-empty" />}
                    <div>
                      <strong>{job.title}</strong>
                      <span>{job.location || job.description.slice(0, 60)}</span>
                    </div>
                  </div>
                </td>
                <td>
                  <UserCell user={job.author} />
                </td>
                <td>
                  {job.applicationsCount} <span className="muted">· {job.viewsCount} views</span>
                </td>
                <td>
                  <Badge tone={job.status === 'open' ? 'green' : 'grey'}>{job.status}</Badge>
                </td>
                <td>{fmtDate(job.createdAt)}</td>
                <td className="cell-actions">
                  <ConfirmButton label="Remove" confirmLabel="Remove post?" icon="trash" tone="ghost" onConfirm={() => remove(job.id)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.data && list.data.items.length === 0 ? <Empty title="No job posts" /> : null}
        <Pagination meta={list.data?.meta} onPage={setPage} />
      </section>
    </div>
  )
}
