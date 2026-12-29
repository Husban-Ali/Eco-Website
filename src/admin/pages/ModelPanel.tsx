import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import { en, fmtNumber } from '../format'
import type { ModelInsights } from '../types'

const BAND_LABELS: Record<string, string> = {
  '<50': 'Under 50%',
  '50-70': '50–70%',
  '70-85': '70–85%',
  '85-95': '85–95%',
  '95+': '95%+',
}

// Low bands in amber, high bands in green, so "how sure" reads at a glance.
const BAND_COLORS = ['#C27C0E', '#D9A441', '#7DBF8E', '#2F9E57', '#16803C']

const pct = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0)

/** How the disease model performs on real farmer photos. */
export default function ModelPanel({ model }: { model: ModelInsights | undefined }) {
  if (!model) {
    return (
      <section className="card">
        <div className="skeleton chart-skeleton" />
      </section>
    )
  }

  const { scans, confident, unsure, healthy, diseased, averageConfidence } = model
  const maxCrop = Math.max(1, ...model.topCrops.map((c) => c.scans))
  const bands = model.confidenceBands.map((b) => ({ ...b, label: BAND_LABELS[b.key] ?? b.key }))

  return (
    <section className="card model-card">
      <div className="card-head">
        <div>
          <h2>Disease model</h2>
          <span className="muted">How the AI does on real farmer photos</span>
        </div>
        <span className="muted">{fmtNumber(scans)} scans</span>
      </div>

      {scans === 0 ? (
        <p className="muted">No scans yet. Results show up here after the first leaf is scanned.</p>
      ) : (
        <>
          <div className="model-stats">
            <ModelStat
              label="Diagnosed"
              value={`${pct(confident, scans)}%`}
              note={`${fmtNumber(confident)} scans gave a clear result`}
              tone="green"
            />
            <ModelStat
              label="Not sure"
              value={`${pct(unsure, scans)}%`}
              note={`${fmtNumber(unsure)} photos were unclear or not a supported leaf`}
              tone="amber"
            />
            <ModelStat
              label="Average confidence"
              value={averageConfidence == null ? '—' : `${Math.round(averageConfidence * 100)}%`}
              note="On the scans it was sure about"
              tone="blue"
            />
            <div className="model-stat">
              <span>Healthy vs diseased</span>
              <div className="split-bar" aria-label={`${healthy} healthy, ${diseased} diseased`}>
                <span className="split-healthy" style={{ flexGrow: healthy || 0.0001 }} />
                <span className="split-diseased" style={{ flexGrow: diseased || 0.0001 }} />
              </div>
              <small>
                <b className="dot dot-healthy" /> {fmtNumber(healthy)} healthy &nbsp;
                <b className="dot dot-diseased" /> {fmtNumber(diseased)} diseased
              </small>
            </div>
          </div>

          <div className="model-grid">
            <div>
              <h3 className="sub-head">Confidence of every scan</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={bands} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                  <CartesianGrid stroke="#E7ECE8" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#6B7A70' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#6B7A70' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: 'rgba(22,128,60,0.06)' }}
                    formatter={(value) => [`${value} scans`, 'Scans']}
                    contentStyle={{ borderRadius: 10, border: '1px solid #E2E8E4', fontSize: 13 }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {bands.map((b, i) => (
                      <Cell key={b.key} fill={BAND_COLORS[i] ?? '#16803C'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <p className="muted small">Below 45% confidence the app tells the farmer “Not sure”.</p>
            </div>

            <div>
              <h3 className="sub-head">Most scanned crops</h3>
              {model.topCrops.length === 0 ? <p className="muted">No clear results yet.</p> : null}
              <ul className="bars">
                {model.topCrops.map((c) => (
                  <li key={en(c.crop, 'unknown')}>
                    <div className="bar-label">
                      <span>{en(c.crop, 'Unknown')}</span>
                      <strong>{c.scans}</strong>
                    </div>
                    <div className="bar bar-stack" title={`${c.diseased} diseased, ${c.scans - c.diseased} healthy`}>
                      <span className="split-diseased" style={{ width: `${(c.diseased / maxCrop) * 100}%` }} />
                      <span className="split-healthy" style={{ width: `${((c.scans - c.diseased) / maxCrop) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
              {model.topCrops.length ? (
                <p className="muted small">
                  <b className="dot dot-diseased" /> diseased &nbsp; <b className="dot dot-healthy" /> healthy
                </p>
              ) : null}
            </div>
          </div>
        </>
      )}
    </section>
  )
}

function ModelStat({ label, value, note, tone }: { label: string; value: string; note: string; tone: 'green' | 'amber' | 'blue' }) {
  return (
    <div className={`model-stat tone-${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  )
}
