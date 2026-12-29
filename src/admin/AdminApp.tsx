import { lazy, Suspense, useEffect, useState, type FormEvent } from 'react'
import { Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'

import { api, QUESTIONS_CHANGED } from './api'
import { useSession } from './hooks'
import { errorText } from './format'
import { Avatar, Icon, ToastProvider, type IconName } from './ui'
import './admin.css'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Questions = lazy(() => import('./pages/Questions'))
const Users = lazy(() => import('./pages/Users'))
const JobPosts = lazy(() => import('./pages/JobPosts'))
const CommunityPosts = lazy(() => import('./pages/CommunityPosts'))
const Comments = lazy(() => import('./pages/Comments'))
const Scans = lazy(() => import('./pages/Scans'))
const Broadcast = lazy(() => import('./pages/Broadcast'))

const NAV: { to: string; label: string; icon: IconName; group?: string }[] = [
  { to: '/admin', label: 'Dashboard', icon: 'dashboard' },
  { to: '/admin/questions', label: 'Expert inbox', icon: 'question' },
  { to: '/admin/users', label: 'Users', icon: 'users' },
  { to: '/admin/job-posts', label: 'Job posts', icon: 'jobs', group: 'Moderation' },
  { to: '/admin/community', label: 'Community posts', icon: 'community', group: 'Moderation' },
  { to: '/admin/comments', label: 'Comments', icon: 'comment', group: 'Moderation' },
  { to: '/admin/scans', label: 'Leaf scans', icon: 'leaf', group: 'Moderation' },
  { to: '/admin/broadcast', label: 'Broadcast', icon: 'broadcast', group: 'Outreach' },
]

export default function AdminApp() {
  const session = useSession()

  useEffect(() => {
    document.title = 'EcoFarm Admin'
  }, [])

  return (
    <div className="admin">
      <ToastProvider>{session ? <Shell /> : <Login />}</ToastProvider>
    </div>
  )
}

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await api.login(email.trim(), password)
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="login">
      <section className="login-art" aria-hidden="true">
        <div className="brand brand-light">
          <span className="brand-mark">
            <Icon name="leaf" size={18} />
          </span>
          EcoFarm
        </div>
        <div>
          <h2>Run the farm network from one place.</h2>
          <p>Answer expert questions, keep the community clean and reach every farmer with one message.</p>
        </div>
      </section>
      <section className="login-form-wrap">
        <form className="login-form" onSubmit={submit}>
          <h1>Admin sign in</h1>
          <p className="muted">For EcoFarm admins and agriculture experts.</p>
          <label className="field">
            <span>Email</span>
            <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          {error ? (
            <p className="form-error" role="alert">
              {error}
            </p>
          ) : null}
          <button className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </section>
    </main>
  )
}

function useOpenQuestions() {
  const [count, setCount] = useState<number | null>(null)
  const { pathname } = useLocation()
  useEffect(() => {
    let alive = true
    const load = () =>
      api
        .questions({ status: 'open', limit: 1 })
        .then((p) => alive && setCount(p.meta.total))
        .catch(() => undefined)
    load()
    const t = setInterval(load, 60_000)
    window.addEventListener(QUESTIONS_CHANGED, load)
    return () => {
      alive = false
      clearInterval(t)
      window.removeEventListener(QUESTIONS_CHANGED, load)
    }
  }, [pathname])
  return count
}

function Shell() {
  const session = useSession()
  const openQuestions = useOpenQuestions()
  const [menuOpen, setMenuOpen] = useState(false)
  // Experts only answer questions: one menu item, every other page sends them to the inbox.
  const isExpert = session?.user.role === 'expert'
  const nav = isExpert ? NAV.filter((item) => item.to === '/admin/questions') : NAV

  return (
    <div className={`shell ${menuOpen ? 'menu-open' : ''}`}>
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">
            <Icon name="leaf" size={18} />
          </span>
          EcoFarm <small>{isExpert ? 'Expert' : 'Admin'}</small>
        </div>
        <nav>
          {nav.map((item, index) => {
            const heading = item.group !== nav[index - 1]?.group ? item.group : undefined
            return (
              <div key={item.to}>
                {heading ? <p className="nav-group">{heading}</p> : null}
                <NavLink to={item.to} end={item.to === '/admin'} className="nav-item" onClick={() => setMenuOpen(false)}>
                  <Icon name={item.icon} />
                  <span>{item.label}</span>
                  {item.to === '/admin/questions' && openQuestions ? <em className="nav-count">{openQuestions}</em> : null}
                </NavLink>
              </div>
            )
          })}
        </nav>
        <div className="sidebar-user">
          <Avatar user={session?.user} size={34} />
          <div>
            <strong>{session?.user.fullName}</strong>
            <span>{session?.user.email}</span>
          </div>
          <button type="button" className="icon-btn" onClick={() => api.logout()} title="Sign out" aria-label="Sign out">
            <Icon name="logout" size={18} />
          </button>
        </div>
      </aside>
      <div className="scrim" onClick={() => setMenuOpen(false)} />
      <div className="main">
        <div className="topbar">
          <button type="button" className="icon-btn" onClick={() => setMenuOpen(true)} aria-label="Open menu">
            <Icon name="menu" />
          </button>
          <span>EcoFarm Admin</span>
        </div>
        <Suspense fallback={<div className="page-loading" />}>
          {isExpert ? (
            <Routes>
              <Route path="questions" element={<Questions />} />
              <Route path="*" element={<Navigate to="/admin/questions" replace />} />
            </Routes>
          ) : (
          <Routes>
            <Route index element={<Dashboard />} />
            <Route path="questions" element={<Questions />} />
            <Route path="users" element={<Users />} />
            <Route path="job-posts" element={<JobPosts />} />
            <Route path="community" element={<CommunityPosts />} />
            <Route path="comments" element={<Comments />} />
            <Route path="scans" element={<Scans />} />
            <Route path="broadcast" element={<Broadcast />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
          )}
        </Suspense>
      </div>
    </div>
  )
}
