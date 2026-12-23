import { useState } from 'react'

import { api } from '../api'
import { useAsync, useDebounced } from '../hooks'
import { errorText, timeAgo } from '../format'
import { ConfirmButton, Empty, ErrorNote, PageHeader, Pagination, SearchBox, SkeletonRows, UserCell, useToast } from '../ui'

export default function Comments() {
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const q = useDebounced(search)
  const list = useAsync(() => api.comments({ search: q, page, limit: 25 }), [q, page])

  const remove = async (id: string) => {
    try {
      await api.removeComment(id)
      toast('Comment deleted')
      list.reload()
    } catch (err) {
      toast(errorText(err), 'error')
    }
  }

  return (
    <div className="page">
      <PageHeader title="Comments" subtitle="Replies on community posts. Deleting a comment cannot be undone." />
      <div className="toolbar">
        <SearchBox value={search} onChange={(v) => { setSearch(v); setPage(1) }} placeholder="Search comment or author" />
      </div>
      <section className="card table-card">
        {list.error ? <ErrorNote message={list.error} onRetry={list.reload} /> : null}
        <table className="table">
          <thead>
            <tr>
              <th>Author</th>
              <th>Comment</th>
              <th>On post</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {list.loading && !list.data ? <SkeletonRows cols={4} /> : null}
            {list.data?.items.map((c) => (
              <tr key={c.id}>
                <td>
                  <UserCell user={c.author} sub={timeAgo(c.createdAt)} />
                </td>
                <td className="cell-text">{c.text}</td>
                <td className="cell-text muted">{c.postExcerpt || '—'}</td>
                <td className="cell-actions">
                  <ConfirmButton label="Delete" confirmLabel="Delete forever?" icon="trash" tone="ghost" onConfirm={() => remove(c.id)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.data && list.data.items.length === 0 ? <Empty title="No comments" /> : null}
        <Pagination meta={list.data?.meta} onPage={setPage} />
      </section>
    </div>
  )
}
