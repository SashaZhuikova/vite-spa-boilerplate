import { useEffect, useRef, useState } from 'react'
import './App.css'

/* ─── Animated EEG / Brain-Wave Canvas ─── */
function BrainWaveCanvas() {
  const canvasRef = useRef(null)
  const spikesRef = useRef([])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let animId
    let offset = 0
    let frame = 0

    function generateSpikes(w) {
      const count = 6
      spikesRef.current = Array.from({ length: count }, (_, i) => ({
        x: (i / count) * w + Math.random() * (w / count),
        amp: 0.4 + Math.random() * 0.6,
        width: 18 + Math.random() * 14,
      }))
    }

    function resize() {
      const dpr = window.devicePixelRatio || 1
      const rect = canvas.getBoundingClientRect()
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      ctx.scale(dpr, dpr)
      generateSpikes(rect.width)
    }

    resize()
    window.addEventListener('resize', resize)

    function waveY(x, off) {
      const h = canvas.getBoundingClientRect().height
      const cy = h / 2
      const w = canvas.getBoundingClientRect().width

      let y = cy
      y += Math.sin((x + off) * 0.025) * 10
      y += Math.sin((x + off) * 0.07) * 5
      y += Math.sin((x + off) * 0.18) * 2.5

      for (const s of spikesRef.current) {
        const sx = ((s.x + off * 1.5) % w + w) % w
        const dist = Math.abs(x - sx)
        if (dist < s.width) {
          const t = 1 - dist / s.width
          y -= Math.pow(t, 2.5) * s.amp * cy * 0.65
        }
      }

      return y
    }

    function draw() {
      const w = canvas.getBoundingClientRect().width
      const h = canvas.getBoundingClientRect().height

      ctx.clearRect(0, 0, w, h)

      /* main line */
      const grad = ctx.createLinearGradient(0, 0, w, 0)
      grad.addColorStop(0,    'rgba(151, 71, 255, 0)')
      grad.addColorStop(0.1,  'rgba(151, 71, 255, 0.7)')
      grad.addColorStop(0.45, 'rgba(0, 200, 255, 1)')
      grad.addColorStop(0.75, 'rgba(75, 255, 165, 0.9)')
      grad.addColorStop(1,    'rgba(75, 255, 165, 0)')

      ctx.beginPath()
      ctx.strokeStyle = grad
      ctx.lineWidth = 1.8
      ctx.lineJoin = 'round'
      for (let x = 0; x <= w; x += 1.5) {
        const y = waveY(x, offset)
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      }
      ctx.stroke()

      /* soft glow */
      const glowGrad = ctx.createLinearGradient(0, 0, w, 0)
      glowGrad.addColorStop(0,    'rgba(151, 71, 255, 0)')
      glowGrad.addColorStop(0.3,  'rgba(151, 71, 255, 0.12)')
      glowGrad.addColorStop(0.6,  'rgba(0, 200, 255, 0.12)')
      glowGrad.addColorStop(1,    'rgba(75, 255, 165, 0)')

      ctx.beginPath()
      ctx.strokeStyle = glowGrad
      ctx.lineWidth = 10
      ctx.filter = 'blur(6px)'
      for (let x = 0; x <= w; x += 3) {
        const y = waveY(x, offset)
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      }
      ctx.stroke()
      ctx.filter = 'none'

      offset += 1.2
      frame++
      if (frame % 240 === 0) generateSpikes(w)

      animId = requestAnimationFrame(draw)
    }

    draw()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={canvasRef} className="brainwave-canvas" />
}

/* ─── Feature Card ─── */
function FeatureCard({ icon, title, description, delay = 0 }) {
  return (
    <div className="feature-card fade-in" style={{ transitionDelay: `${delay}ms` }}>
      <span className="feature-icon">{icon}</span>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  )
}

/* ─── Step Card ─── */
function StepCard({ number, title, description, delay = 0 }) {
  return (
    <div className="step-card fade-in" style={{ transitionDelay: `${delay}ms` }}>
      <div className="step-number">{number}</div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  )
}

/* ─── Spec Row ─── */
function SpecRow({ label, value }) {
  return (
    <div className="spec-item">
      <span className="spec-label">{label}</span>
      <span className="spec-value">{value}</span>
    </div>
  )
}

/* ─── Main App ─── */
export default function App() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })

    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add('is-visible')
      }),
      { threshold: 0.12 }
    )

    setTimeout(() => {
      document.querySelectorAll('.fade-in').forEach((el) => observer.observe(el))
    }, 100)

    return () => {
      window.removeEventListener('scroll', onScroll)
      observer.disconnect()
    }
  }, [])

  return (
    <div className="app">

      {/* ── NAVBAR ── */}
      <nav className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
        <div className="nav-container">
          <a href="#" className="nav-logo">SYNAPSE</a>

          <div className={`nav-links ${menuOpen ? 'nav-open' : ''}`}>
            <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
            <a href="#technology" onClick={() => setMenuOpen(false)}>Technology</a>
            <a href="#how-it-works" onClick={() => setMenuOpen(false)}>Research</a>
            <a href="#preorder" onClick={() => setMenuOpen(false)}>Shop</a>
          </div>

          <div className="nav-right">
            <a href="#preorder" className="nav-cta">Pre-order</a>
            <button
              className={`hamburger ${menuOpen ? 'is-open' : ''}`}
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              <span /><span /><span />
            </button>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="hero">
        <div className="hero-bg">
          <div className="orb orb-1" />
          <div className="orb orb-2" />
          <div className="orb orb-3" />
        </div>

        <div className="hero-content">
          <div className="hero-badge fade-in">
            <span className="badge-dot" />
            Introducing SYNAPSE
          </div>

          <h1 className="hero-title fade-in">
            Your mind has never<br />been this understood.
          </h1>

          <p className="hero-subtitle fade-in">
            32-channel EEG meets on-device AI. SYNAPSE decodes your brain activity
            in real time — giving you unprecedented insight into your own consciousness.
          </p>

          <div className="hero-cta fade-in">
            <a href="#preorder" className="btn-primary">Pre-order from $999</a>
            <a href="#features" className="btn-ghost">Learn more ↓</a>
          </div>
        </div>

        <div className="hero-wave">
          <BrainWaveCanvas />
        </div>
      </section>

      {/* ── STATEMENT STRIP ── */}
      <section className="statement">
        <div className="statement-inner fade-in">
          <p className="statement-text">
            The world's most advanced brain-computer interface.<br />
            Backed by 12 years of neuroscience research.
          </p>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="features" id="features">
        <div className="section-container">
          <div className="section-header fade-in">
            <span className="section-label">Features</span>
            <h2>Engineered for<br />the human mind.</h2>
            <p>Every detail of SYNAPSE is designed to give you the deepest possible understanding of your neural activity.</p>
          </div>

          <div className="features-grid">
            <FeatureCard delay={0}   icon="⚡" title="32-Channel Precision"   description="Medical-grade EEG sensors capture 32 distinct neural channels with sub-millisecond timing — the same standard used in leading neuroscience labs worldwide." />
            <FeatureCard delay={80}  icon="🧠" title="On-Device AI"           description="The SYNAPSE Neural Chip processes 4.2 GB of brainwave data per second entirely on-device. Your neural data never leaves your head." />
            <FeatureCard delay={160} icon="📊" title="Real-Time Insights"     description="Monitor your focus, stress, creativity, and emotional state as they unfold. Understand your cognitive patterns with scientific precision." />
            <FeatureCard delay={0}   icon="🌙" title="Sleep Architecture"     description="Track every stage of your sleep cycle with clinical-grade accuracy. Identify patterns, optimise your rest, and wake up genuinely refreshed." />
            <FeatureCard delay={80}  icon="🔒" title="Complete Privacy"       description="Your brain data is yours alone. All processing happens on-device. Nothing is transmitted, stored, or analysed in the cloud — ever." />
            <FeatureCard delay={160} icon="🔋" title="All-Day Battery"        description="18 hours of continuous neural recording. Charges wirelessly in 45 minutes with our MagSafe-compatible charging pad." />
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="how-it-works" id="how-it-works">
        <div className="section-container">
          <div className="section-header fade-in">
            <span className="section-label">How It Works</span>
            <h2>Three steps to<br />self-understanding.</h2>
          </div>

          <div className="steps-grid">
            <StepCard delay={0}   number="01" title="Wear"       description="Place SYNAPSE on your head. The 32 dry electrodes make automatic contact. No gel, no setup, no fuss. Ready in seconds." />
            <StepCard delay={120} number="02" title="Calibrate"  description="A 60-second session establishes your unique neural baseline. SYNAPSE learns the specific signature of your brain." />
            <StepCard delay={240} number="03" title="Understand" description="Real-time AI analysis delivers continuous, personalised insights into your cognitive state — on your phone, watch, or laptop." />
          </div>
        </div>
      </section>

      {/* ── TECHNOLOGY ── */}
      <section className="technology" id="technology">
        <div className="section-container">
          <div className="section-header fade-in">
            <span className="section-label">Technology</span>
            <h2>Built on a decade<br />of neuroscience.</h2>
          </div>

          <div className="tech-grid">
            <div className="tech-visual fade-in">
              <div className="tech-orb">
                <div className="tech-ring ring-1" />
                <div className="tech-ring ring-2" />
                <div className="tech-ring ring-3" />
                <div className="tech-core">
                  <span>SYNAPSE</span>
                  <span>Neural Chip</span>
                </div>
              </div>
            </div>

            <div className="tech-specs fade-in">
              <SpecRow label="Neural Chip"       value="12-core AI processor" />
              <SpecRow label="EEG Resolution"    value="24-bit / 1000 Hz" />
              <SpecRow label="Channels"          value="32 active electrodes" />
              <SpecRow label="Processing Speed"  value="4.2 GB/s on-device" />
              <SpecRow label="Connectivity"      value="Bluetooth 5.3 · Wi-Fi 6" />
              <SpecRow label="Battery"           value="18 h · 45-min wireless charge" />
              <SpecRow label="Compatibility"     value="iOS 17+ · Android 14+ · macOS" />
              <SpecRow label="Materials"         value="Aerospace-grade titanium" />
            </div>
          </div>
        </div>
      </section>

      {/* ── PRE-ORDER ── */}
      <section className="preorder" id="preorder">
        <div className="preorder-glow" />
        <div className="preorder-content fade-in">
          <span className="section-label">Available March 2026</span>
          <h2>The future<br />of mind, today.</h2>
          <p>Be among the first to experience the most advanced brain-computer interface ever built.</p>

          <div className="preorder-cards">
            <div className="price-card">
              <span className="price-model">SYNAPSE</span>
              <span className="price">$999</span>
              <span className="price-desc">32-channel EEG · 18 h battery<br />Standard titanium finish</span>
              <a href="#" className="btn-primary">Pre-order</a>
            </div>

            <div className="price-card price-card-pro">
              <div className="price-badge">Most Popular</div>
              <span className="price-model">SYNAPSE Pro</span>
              <span className="price">$1,299</span>
              <span className="price-desc">64-channel EEG · 24 h battery<br />Space black titanium finish</span>
              <a href="#" className="btn-primary">Pre-order</a>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="footer">
        <div className="footer-container">
          <div className="footer-top">
            <div className="footer-brand">
              <span className="footer-logo">SYNAPSE</span>
              <span className="footer-tagline">AI Brain Wave Intelligence</span>
            </div>
            <div className="footer-links">
              <div className="footer-col">
                <h4>Product</h4>
                <a href="#features">Features</a>
                <a href="#technology">Technology</a>
                <a href="#how-it-works">Research</a>
                <a href="#preorder">Pre-order</a>
              </div>
              <div className="footer-col">
                <h4>Company</h4>
                <a href="#">About</a>
                <a href="#">Careers</a>
                <a href="#">Press</a>
                <a href="#">Contact</a>
              </div>
              <div className="footer-col">
                <h4>Legal</h4>
                <a href="#">Privacy</a>
                <a href="#">Terms</a>
                <a href="#">Accessibility</a>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <p>Copyright © 2026 SYNAPSE Inc. All rights reserved.</p>
            <p>SYNAPSE is not a medical device. For research and wellness purposes only.</p>
          </div>
        </div>
      </footer>

    </div>
  )
}
