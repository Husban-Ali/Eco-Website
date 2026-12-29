import type {
  Announcement,
  Audience,
  AuthPayload,
  CommentRow,
  CommunityPostRow,
  JobPostRow,
  Page,
  PageMeta,
  Question,
  QuestionStatus,
  Role,
  ScanRow,
  Stats,
  User,
  UserDetail,
  UserStatus,
} from './types'

// In development only, `localStorage['ecofarm.admin.api']` can point the panel at a local API.
const DEV_API = import.meta.env.DEV ? localStorage.getItem('ecofarm.admin.api') : null
const BASE = (DEV_API || import.meta.env.VITE_API_URL || 'https://husban.bigwalstudio.com').replace(/\/+$/, '')
const STORAGE_KEY = 'ecofarm.admin.session'

interface Session {
  accessToken: string
  refreshToken: string
  user: User
}

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

let session: Session | null = readSession()
let refreshing: Promise<boolean> | null = null
const listeners = new Set<() => void>()

function readSession(): Session | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Session) : null
  } catch {
    return null
  }
}

function writeSession(next: Session | null) {
  session = next
  if (next) localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  else localStorage.removeItem(STORAGE_KEY)
  listeners.forEach((fn) => fn())
}

export function getSession() {
  return session
}

export function onSessionChange(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

type Query = Record<string, string | number | undefined | null>

function buildUrl(path: string, query?: Query) {
  const url = new URL(`${BASE}/api${path}`)
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value))
    }
  }
  return url.toString()
}

interface Envelope<T> {
  success: boolean
  message: string
  data: T
  meta?: PageMeta
}

async function send<T>(method: string, path: string, body?: unknown, query?: Query, retry = true): Promise<Envelope<T>> {
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (session) headers.Authorization = `Bearer ${session.accessToken}`

  let res: Response
  try {
    res = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check your internet connection.')
  }

  if (res.status === 401 && retry && session && path !== '/auth/refresh') {
    if (await refreshSession()) return send<T>(method, path, body, query, false)
    writeSession(null)
  }

  const json = (await res.json().catch(() => null)) as (Envelope<T> & { message?: string | string[] }) | null
  if (!res.ok || !json || json.success === false) {
    const raw = json?.message
    const message = Array.isArray(raw) ? raw.join(', ') : raw || `Request failed (${res.status})`
    throw new ApiError(res.status, message)
  }
  return json
}

/** One refresh at a time: parallel 401s wait for the same new token. */
function refreshSession(): Promise<boolean> {
  if (!session) return Promise.resolve(false)
  refreshing ??= (async () => {
    try {
      const res = await fetch(buildUrl('/auth/refresh'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: session?.refreshToken }),
      })
      if (!res.ok) return false
      const json = (await res.json()) as Envelope<AuthPayload>
      writeSession({ accessToken: json.data.accessToken, refreshToken: json.data.refreshToken, user: json.data.user })
      return true
    } catch {
      return false
    } finally {
      refreshing = null
    }
  })()
  return refreshing
}

async function data<T>(method: string, path: string, body?: unknown, query?: Query) {
  return (await send<T>(method, path, body, query)).data
}

async function page<T>(path: string, query?: Query): Promise<Page<T>> {
  const res = await send<T[]>('GET', path, undefined, query)
  return {
    items: res.data ?? [],
    meta: res.meta ?? { page: 1, limit: res.data?.length ?? 0, total: res.data?.length ?? 0 },
  }
}

export interface ListQuery {
  page?: number
  limit?: number
  search?: string
  status?: string
  role?: string
}

export const api = {
  async login(email: string, password: string) {
    const payload = await data<AuthPayload>('POST', '/auth/login', { email, password })
    if (payload.user.role !== 'admin' && payload.user.role !== 'expert') {
      // Do not keep a non-admin session around in the panel.
      await fetch(buildUrl('/auth/logout'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: payload.refreshToken }),
      }).catch(() => undefined)
      throw new ApiError(403, 'This account is not an admin or expert.')
    }
    writeSession({ accessToken: payload.accessToken, refreshToken: payload.refreshToken, user: payload.user })
    return payload.user
  },

  async logout() {
    const token = session?.refreshToken
    writeSession(null)
    if (token) await data('POST', '/auth/logout', { refreshToken: token }).catch(() => undefined)
  },

  stats: () => data<Stats>('GET', '/admin/stats'),

  users: (q: ListQuery) => page<User>('/admin/users', { ...q }),
  user: (id: string) => data<UserDetail>('GET', `/admin/users/${id}`),
  setUserStatus: (id: string, status: UserStatus) => data<User>('PATCH', `/admin/users/${id}/status`, { status }),
  setUserRole: (id: string, role: Role) => data<UserDetail>('PATCH', `/admin/users/${id}/role`, { role }),

  questions: (q: ListQuery) => page<Question>('/admin/expert-questions', { ...q }),
  question: (id: string) => data<Question>('GET', `/admin/expert-questions/${id}`),
  answerQuestion: (id: string, answer: string) =>
    data<Question>('PATCH', `/admin/expert-questions/${id}/answer`, { answer }),
  closeQuestion: (id: string) => data<Question>('PATCH', `/admin/expert-questions/${id}/close`),

  jobPosts: (q: ListQuery) => page<JobPostRow>('/admin/job-posts', { ...q }),
  removeJobPost: (id: string) => data('DELETE', `/admin/job-posts/${id}`),
  communityPosts: (q: ListQuery) => page<CommunityPostRow>('/admin/community-posts', { ...q }),
  removeCommunityPost: (id: string) => data('DELETE', `/admin/community-posts/${id}`),
  comments: (q: ListQuery) => page<CommentRow>('/admin/comments', { ...q }),
  removeComment: (id: string) => data('DELETE', `/admin/comments/${id}`),
  scans: (q: ListQuery) => page<ScanRow>('/admin/scans', { ...q }),

  announcements: (q: ListQuery) => page<Announcement>('/admin/announcements', { ...q }),
  removeAnnouncement: (id: string) => data('DELETE', `/admin/announcements/${id}`),
  broadcast: (audience: Audience, title: string, body: string) =>
    data<{ recipients?: number }>('POST', '/admin/broadcast', { audience, title, body }),
}

export type QuestionFilter = QuestionStatus | ''

/** Fired on window after a question is answered or closed, so counters refresh. */
export const QUESTIONS_CHANGED = 'ecofarm:questions-changed'
