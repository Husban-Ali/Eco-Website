import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'

import { CONTENT as t, CROPS, DISEASES } from './content'
import { ScanReadout, ResultMeter } from './LiveReadouts'
import { useReveal, useSmoothScroll } from './motion'
import './landing.css'

const LeafScene = lazy(() => import('./LeafScene'))

const APK_URL = import.meta.env.VITE_APK_URL as string | undefined

function LeafLogo() {
  return (
    <svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true">
      <rect width="64" height="64" rx="18" fill="rgba(61,190,110,0.16)" />
      <path d="M48 14C28 14 16 25 16 41c0 3 .6 5.6 1.6 8 4-10 11-17 21-21-8 6-13 13-15 22 2.6 1 5.4 1.4 8.4 1.4C44 51.4 50 38 48 14Z" fill="#3DBE6E" />
    </svg>
  )
}

function Label({ index, text }: { index: string; text: string }) {
  return (
    <p className="label" data-reveal>
      <span>{index}</span>
      <span className="label-rule" />
      <span>{text}</span>
    </p>
  )
}

function Title({ lines, className = '' }: { lines: string[]; className?: string }) {
  return (
    <h2 className={`title ${className}`} data-split>
      {lines.map((line) => (
        <span className="line" key={line}>
          <span>{line}</span>
        </span>
      ))}
    </h2>
  )
}

function DownloadButton({ text, soon }: { text: string; soon: string }) {
  const icon = (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path fill="currentColor" d="M17.6 9.48 19.44 6.3a.38.38 0 0 0-.66-.38l-1.87 3.23a11.4 11.4 0 0 0-9.82 0L5.22 5.92a.38.38 0 1 0-.66.38L6.4 9.48A10.8 10.8 0 0 0 1 18h22a10.8 10.8 0 0 0-5.4-8.52ZM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5Zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5Z" />
    </svg>
  )
  return APK_URL ? (
    <a className="btn btn-primary" href={APK_URL} download>
      {icon}
      {text}
    </a>
  ) : (
    <a className="btn btn-primary" href="#download" title={soon}>
      {icon}
      {text}
    </a>
  )
}

export default function Landing() {
  useSmoothScroll()
  useReveal()

  return (
    <div className="landing">
      <div className="backdrop" aria-hidden="true">
        <div className="grain" />
      </div>
      <Suspense fallback={null}>
        <LeafScene />
      </Suspense>

      <header className="nav">
        <a className="brand" href="#top">
          <LeafLogo />
          <span>EcoFarm</span>
        </a>
        <nav className="nav-links" aria-label="Sections">
          <a href="#detect">{t.nav.detect}</a>
          <a href="#expert">{t.nav.expert}</a>
          <a href="#jobs">{t.nav.jobs}</a>
          <a href="#weather">{t.nav.weather}</a>
          <a href="#download">{t.nav.download}</a>
        </nav>
        <div className="nav-actions">
          <a className="btn btn-small" href="#download">
            {t.nav.getApp}
          </a>
        </div>
      </header>

      <main>
        {/* HERO — the leaf starts healthy on the side */}
        <section className="hero" id="top" data-leaf="hero">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <p className="eyebrow" data-reveal>
                <span className="dot" />
                {t.hero.eyebrow}
              </p>
              <h1 className="display" data-split>
                {t.hero.title.map((line, i) => (
                  <span className="line" key={line}>
                    <span className={i === 1 ? 'accent' : ''}>{line}</span>
                  </span>
                ))}
              </h1>
              <p className="lead" data-reveal>
                {t.hero.lead}
              </p>
              <div className="actions" data-reveal>
                <DownloadButton text={t.hero.primary} soon={t.download.soon} />
                <a className="btn btn-ghost" href="#problem">
                  {t.hero.secondary}
                  <span aria-hidden="true">↓</span>
                </a>
              </div>
            </div>
          </div>
          <p className="scroll-hint">{t.hero.scroll}</p>
          <span className="corner-index">00</span>
        </section>

        <section className="numbers" aria-label="EcoFarm in numbers">
          <div className="wrap numbers-grid">
            {t.numbers.map((n) => (
              <div className="number" key={n.label} data-reveal>
                <strong>{n.value}</strong>
                <span>{n.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 01 PROBLEM — the leaf crosses to the left and gets sick as you read */}
        <section className="story problem" id="problem">
          <div data-leaf="problem-start" className="anchor" />
          <div className="wrap story-grid story-right">
            <div className="story-copy">
              <Label index={t.problem.index} text={t.problem.label} />
              <Title lines={[t.problem.title]} />
              <p className="body" data-reveal>
                {t.problem.body}
              </p>
              <ol className="timeline">
                {t.problem.points.map((point, i) => (
                  <li key={point} data-reveal>
                    <span className="timeline-dot" style={{ opacity: 0.4 + i * 0.3 }} />
                    {point}
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <div data-leaf="problem-end" className="anchor" style={{ top: '62%' }} />
        </section>

        {/* 02 DETECT — the leaf moves right and the scan line reads it */}
        <section className="story detect" id="detect">
          <div data-leaf="detect-start" className="anchor" style={{ top: '18%' }} />
          <div className="wrap story-grid story-left">
            <div className="story-copy">
              <Label index={t.detect.index} text={t.detect.label} />
              <Title lines={[t.detect.title]} />
              <p className="body" data-reveal>
                {t.detect.body}
              </p>
              <ScanReadout label={t.detect.scanning} steps={t.detect.steps} />
            </div>
          </div>
          <div data-leaf="detect-end" className="anchor" style={{ top: '68%' }} />
        </section>

        {/* 03 RESULT — the leaf steps aside and the answer appears */}
        <section className="story result" id="result">
          <div data-leaf="result" className="anchor" />
          <div className="wrap story-grid story-right">
            <div className="story-copy">
              <Label index={t.result.index} text={t.result.label} />
              <article className="result-card" data-reveal>
                <div className="result-head">
                  <div>
                    <p className="result-crop">{t.result.crop}</p>
                    <h3>{t.result.disease}</h3>
                  </div>
                  <span className="pill pill-danger">{t.result.high}</span>
                </div>
                <p className="result-cause">{t.result.cause}</p>
                <div className="result-stats">
                  <ResultMeter label={t.result.confidence} value={91} />
                  <div className="stat">
                    <span>{t.result.severity}</span>
                    <strong className="danger">{t.result.high}</strong>
                    <div className="bars">
                      <i />
                      <i />
                      <i />
                    </div>
                  </div>
                </div>
                <div className="result-block">
                  <h4>{t.result.symptoms}</h4>
                  <ul>
                    {t.result.symptomList.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div className="result-block organic">
                  <h4>{t.result.organic}</h4>
                  <p>{t.result.organicText}</p>
                </div>
              </article>
              <p className="footnote" data-reveal>
                {t.result.note}
              </p>
            </div>
          </div>
        </section>

        {/* 04 EXPERT — while the expert answers, the leaf heals */}
        <section className="story expert" id="expert">
          <div className="wrap story-grid story-left">
            <div className="story-copy">
              <Label index={t.expert.index} text={t.expert.label} />
              <Title lines={[t.expert.title]} />
              <p className="body" data-reveal>
                {t.expert.body}
              </p>
              <div className="chat" data-reveal>
                <div className="bubble bubble-me">
                  <div className="bubble-scan">
                    <span className="mini-leaf" aria-hidden="true" />
                    <span>{t.result.crop} · {t.result.disease} · 91%</span>
                  </div>
                  <p>{t.expert.question}</p>
                </div>
                <div className="bubble bubble-expert">
                  <p className="bubble-by">
                    <span className="verified" aria-hidden="true">✓</span>
                    {t.expert.answerBy}
                  </p>
                  <p>{t.expert.answer}</p>
                </div>
              </div>
              <p className="footnote heal" data-reveal>
                {t.expert.heal}
              </p>
            </div>
          </div>
          <div data-leaf="expert-end" className="anchor" style={{ top: '70%' }} />
        </section>

        {/* 05 JOBS */}
        <section className="section jobs" id="jobs" data-leaf="jobs">
          <div className="wrap">
            <Label index={t.jobs.index} text={t.jobs.label} />
            <Title lines={[t.jobs.title]} />
            <div className="cards-2">
              {[t.jobs.farmers, t.jobs.owners].map((side, i) => (
                <article className={`card ${i === 1 ? 'card-tint' : ''}`} key={side.tag} data-reveal>
                  <p className="card-tag">{side.tag}</p>
                  <h3>{side.title}</h3>
                  <ul className="checks">
                    {side.list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 06 WEATHER */}
        <section className="section weather" id="weather" data-leaf="weather">
          <div className="wrap">
            <Label index={t.weather.index} text={t.weather.label} />
            <Title lines={[t.weather.title]} />
            <p className="body narrow" data-reveal>
              {t.weather.body}
            </p>
            <div className="forecast" data-reveal>
              {t.weather.days.map((day, i) => (
                <div className="day" key={day}>
                  <span>{day}</span>
                  <i className={`wx wx-${['sun', 'rain', 'storm', 'frost', 'sun'][i]}`} aria-hidden="true" />
                  <strong>{['31°', '24°', '22°', '9°', '27°'][i]}</strong>
                </div>
              ))}
            </div>
            <div className="alerts" data-reveal>
              {t.weather.alerts.map((a, i) => (
                <span className={`pill pill-${['frost', 'rain', 'heat', 'wind'][i]}`} key={a}>
                  {a}
                </span>
              ))}
            </div>
            <p className="credit">{t.weather.credit}</p>
          </div>
        </section>

        {/* 07 COMMUNITY */}
        <section className="section community" id="community" data-leaf="community">
          <div className="wrap community-grid">
            <div>
              <Label index={t.community.index} text={t.community.label} />
              <Title lines={[t.community.title]} />
              <p className="body" data-reveal>
                {t.community.body}
              </p>
            </div>
            <ul className="feature-list">
              {t.community.features.map((f, i) => (
                <li key={f} data-reveal>
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="library" aria-label={t.library.title}>
          <p className="library-title">{t.library.title}</p>
          <div className="marquee">
            <div className="marquee-track">
              {[...DISEASES, ...DISEASES].map((d, i) => (
                <span className="chip" key={`${d}-${i}`}>
                  {d}
                </span>
              ))}
            </div>
          </div>
          <div className="marquee reverse">
            <div className="marquee-track">
              {[...CROPS, ...CROPS].map((c, i) => (
                <span className="chip chip-green" key={`${c}-${i}`}>
                  {c}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="download" id="download" data-leaf="download">
          <div className="wrap download-grid">
            <div>
              <h2 className="display" data-split>
                {t.download.title.map((line, i) => (
                  <span className="line" key={line}>
                    <span className={i === 1 ? 'accent' : ''}>{line}</span>
                  </span>
                ))}
              </h2>
              <p className="lead" data-reveal>
                {t.download.body}
              </p>
              <div className="actions" data-reveal>
                <DownloadButton text={t.download.button} soon={t.download.soon} />
              </div>
              {!APK_URL ? <p className="footnote">{t.download.soon}</p> : null}
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap footer-row">
          <a className="brand" href="#top">
            <LeafLogo />
            <span>EcoFarm</span>
          </a>
          <p>{t.footer.line}</p>
          <div className="footer-links">
            <a href="#detect">{t.nav.detect}</a>
            <a href="#jobs">{t.nav.jobs}</a>
            <a href="#weather">{t.nav.weather}</a>
            <Link to="/admin">{t.footer.admin}</Link>
          </div>
          <p className="copy">© 2026 EcoFarm</p>
        </div>
      </footer>
    </div>
  )
}
