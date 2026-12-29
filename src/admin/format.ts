import type { LocalizedText } from './types'

export type Tone = 'green' | 'amber' | 'red' | 'grey' | 'blue'

/* ---------------------------------------------------------------- format */

const dateFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const timeFmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' })
const numberFmt = new Intl.NumberFormat('en-US')

export const fmtNumber = (n: number) => numberFmt.format(n)
export const fmtDate = (iso: string) => dateFmt.format(new Date(iso))
export const fmtDateTime = (iso: string) => `${dateFmt.format(new Date(iso))}, ${timeFmt.format(new Date(iso))}`

export function timeAgo(iso: string) {
  const seconds = Math.round((Date.now() - new Date(iso).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days < 30) return `${days}d ago`
  return fmtDate(iso)
}

export const en = (text: LocalizedText | null | undefined, fallback = '—') => text?.en || text?.ur || fallback

const ROLE_LABELS: Record<string, string> = { user: 'Landowner', farmer: 'Farmer', expert: 'Expert', admin: 'Admin' }

export const roleLabel = (role: string) => ROLE_LABELS[role] ?? role

export const statusTone = (status: string): Tone =>
  status === 'active' || status === 'answered' || status === 'open-job' || status === 'accepted'
    ? 'green'
    : status === 'open' || status === 'pending'
      ? 'amber'
      : status === 'blocked' || status === 'rejected'
        ? 'red'
        : 'grey'

export const errorText = (err: unknown) => (err instanceof Error ? err.message : 'Something went wrong')
