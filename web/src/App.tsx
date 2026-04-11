import { useState, useEffect } from 'react'
import AvatarEmbed from './components/AvatarEmbed'

export type AvatarState = 'idle' | 'thinking' | 'speaking' | 'alert'

const DEMO_CYCLE: { state: AvatarState; duration: number; label: string }[] = [
  { state: 'idle',     duration: 4000,  label: 'STANDBY' },
  { state: 'thinking', duration: 3500,  label: 'PROCESSING...' },
  { state: 'speaking', duration: 4000,  label: 'TRANSMITTING' },
  { state: 'alert',    duration: 2500,  label: '⚠ ALERT' },
  { state: 'idle',     duration: 3000,  label: 'STANDBY' },
]

const STATE_COLORS: Record<AvatarState, string> = {
  idle:     '#00ff88',
  thinking: '#ffcc00',
  speaking: '#00ccff',
  alert:    '#ff4444',
}

const FEATURES = [
  {
    icon: '🤖',
    title: 'Living Desktop Companion',
    desc: 'A transparent 3D robot that lives on your Windows desktop — idle, thinking, speaking, and alerting based on real AI activity.',
  },
  {
    icon: '⛓',
    title: 'WicChain Native',
    desc: 'Wired into the WicChain autonomous agent stack. Gas oracle, testnet health, and threat signals drive the avatar in real time.',
  },
  {
    icon: '👁',
    title: 'Full State Awareness',
    desc: 'Knows when agents are running, when threats are detected, and when the protocol speaks. Every expression is earned.',
  },
  {
    icon: '🔒',
    title: 'Sentinel Integration',
    desc: 'Connected to the vault audit layer. THREAT detections from Social Scout flip the avatar to red alert instantly.',
  },
]

export default function App(): JSX.Element {
  const [demoIdx, setDemoIdx] = useState(0)
  const current = DEMO_CYCLE[demoIdx % DEMO_CYCLE.length]

  // Auto-cycle avatar state for demo
  useEffect(() => {
    const t = setTimeout(() => {
      setDemoIdx((i) => i + 1)
    }, current.duration)
    return () => clearTimeout(t)
  }, [demoIdx, current.duration])

  const stateColor = STATE_COLORS[current.state]

  return (
    <div className="page">
      {/* ── Nav ───────────────────────────────────────────── */}
      <nav className="nav">
        <span className="nav-logo">
          <img src="/scorpion.svg" alt="Scorpion" className="nav-scorpion" />
          MY WICCLAW
        </span>
        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#avatar">Live Demo</a>
          <a href="https://github.com/wicfoundation8/my-wicclaw" target="_blank" rel="noopener noreferrer">GitHub</a>
        </div>
      </nav>

      {/* ── Hero ──────────────────────────────────────────── */}
      <section className="hero">
        <div className="hero-text">
          <div className="badge">WicChain Protocol · Phase 2</div>
          <div className="hero-scorpion-wrap">
            <img src="/scorpion.svg" alt="MY WICCLAW Scorpion" className="hero-scorpion" />
          </div>
          <h1>
            MY<br />
            <span className="gradient-text">WICCLAW</span>
          </h1>
          <p className="hero-sub">
            A 3D robot avatar that lives on your desktop.<br />
            Powered by autonomous AI agents. Always watching.
          </p>
          <div className="hero-actions">
            <a
              className="btn-primary"
              href="https://github.com/wicfoundation8/my-wicclaw/releases/latest"
              target="_blank"
              rel="noopener noreferrer"
            >
              ↓ Download for Windows
            </a>
            <a className="btn-ghost" href="https://github.com/wicfoundation8/my-wicclaw" target="_blank" rel="noopener noreferrer">
              View on GitHub →
            </a>
          </div>
        </div>

        {/* Live avatar preview */}
        <div className="hero-avatar" id="avatar">
          <div className="avatar-frame">
            <div className="avatar-canvas-wrap">
              <AvatarEmbed state={current.state} />
            </div>
            <div className="avatar-hud">
              <span className="hud-dot" style={{ background: stateColor }} />
              <span className="hud-label" style={{ color: stateColor }}>{current.label}</span>
            </div>
            <div className="avatar-scanline" />
          </div>
          <p className="avatar-caption">Live demo · auto-cycling states</p>
        </div>
      </section>

      {/* ── States ────────────────────────────────────────── */}
      <section className="states-strip">
        {(['idle', 'thinking', 'speaking', 'alert'] as AvatarState[]).map((s) => (
          <div
            key={s}
            className={`state-chip ${current.state === s ? 'active' : ''}`}
            style={{ '--chip-color': STATE_COLORS[s] } as React.CSSProperties}
          >
            <span className="chip-dot" />
            {s.toUpperCase()}
          </div>
        ))}
      </section>

      {/* ── Features ──────────────────────────────────────── */}
      <section className="features" id="features">
        <h2>Built for the Protocol</h2>
        <div className="features-grid">
          {FEATURES.map((f) => (
            <div className="feature-card" key={f.title}>
              <span className="feature-icon">{f.icon}</span>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Architecture ──────────────────────────────────── */}
      <section className="arch">
        <h2>Architecture</h2>
        <div className="arch-diagram">
          <div className="arch-box">
            <span>WicChain Agents</span>
            <small>Gas Oracle · Social Scout · Sentinel</small>
          </div>
          <div className="arch-arrow">WebSocket<br/>ws://localhost:8765</div>
          <div className="arch-box highlight">
            <span>MY WICCLAW</span>
            <small>Electron · Three.js · VRM</small>
          </div>
          <div className="arch-arrow">Desktop<br/>Overlay</div>
          <div className="arch-box">
            <span>Windows Desktop</span>
            <small>Transparent · Always on Top</small>
          </div>
        </div>
      </section>

      {/* ── Download ──────────────────────────────────────── */}
      <section className="download">
        <div className="download-card">
          <h2>Get MY WICCLAW</h2>
          <p>One-click install. Transparent overlay. No terminal required.</p>
          <div className="dl-actions">
            <a
              className="btn-primary large"
              href="https://github.com/wicfoundation8/my-wicclaw/releases/latest"
              target="_blank"
              rel="noopener noreferrer"
            >
              ↓ Download for Windows 11
            </a>
          </div>
          <div className="dl-stack">
            <span>Electron</span>
            <span>Three.js</span>
            <span>@pixiv/three-vrm</span>
            <span>Python WebSocket</span>
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────── */}
      <footer className="footer">
        <span>MY WICCLAW · WicChain Protocol</span>
        <a href="https://github.com/wicfoundation8/my-wicclaw" target="_blank" rel="noopener noreferrer">GitHub</a>
      </footer>
    </div>
  )
}
