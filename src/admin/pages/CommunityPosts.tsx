import { useState } from 'react'

import { api } from '../api'
import { useAsync, useDebounced } from '../hooks'
import { errorText, timeAgo } from '../format'
import { ConfirmButton, Empty, ErrorNote, PageHeader, Pagination, SearchBox, UserCell, useToast } from '../ui'

export default function CommunityPosts() {
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const q = useDebounced(search)
  const list = useAsync(() => api.communityPosts({ search: q, page, limit: 18 }), [q, page])

  const remove = async (id: string) => {
    try {
      await api.removeCommunityPost(id)
      toast('Post removed')
      list.reload()
    } catch (err) {
      toast(errorText(err), 'error')
    }
  }

  return (
    <div className="page">
      <PageHeader title="Community posts" subtitle="What farmers share with each other. Remove anything abusive, fake or off-topic." />
      <div className="toolbar">
        <SearchBox value={search} onChange={(v) => { setSearch(v); setPage(1) }} placeholder="Search text or author" />
      </div>
      {list.error ? <ErrorNote message={list.error} onRetry={list.reload} /> : null}
      {list.loading && !list.data ? <p className="muted">Loading posts…</p> : null}
      {list.data && list.data.items.length === 0 ? <Empty title="No posts" /> : null}
      <div className="post-grid">
        {list.data?.items.map((post) => (
          <article key={post.id} className="card post-card">
            <header>
              <UserCell user={post.author} sub={timeAgo(post.createdAt)} />
            </header>
            {post.images.length ? (
              <div className={`post-images n${Math.min(post.images.length, 3)}`}>
                {post.images.slice(0, 3).map((src) => (
                  <a key={src} href={src} target="_blank" rel="noreferrer">
                    <img src={src} alt="" loading="lazy" />
                  </a>
                ))}
              </div>
            ) : null}
            <p className="post-text">{post.content}</p>
            <footer>
              <span className="muted">
                {post.likesCount} likes · {post.commentsCount} comments
              </span>
              <ConfirmButton label="Remove" confirmLabel="Remove post?" icon="trash" tone="ghost" onConfirm={() => remove(post.id)} />
            </footer>
          </article>
        ))}
      </div>
      <Pagination meta={list.data?.meta} onPage={setPage} />
    </div>
  )
}
