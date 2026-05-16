/* ============================================================
   FakeBet — Landing page
   "Trading-floor × neon-arcade" aesthetic.
   ============================================================ */

.landing-body {
  min-height: 100vh;
  position: relative;
  background: var(--bg-deep);
  overflow-x: hidden;
}

/* ------------------------------------------------------------
   Backgrounds: subtle grid, radial mesh, floating ticker cards
   ------------------------------------------------------------ */
.bg-grid {
  position: fixed; inset: 0; z-index: 0; pointer-events: none;
  background-image:
    linear-gradient(to right,  rgba(255,255,255,0.03) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px);
  background-size: 64px 64px;
  mask-image: radial-gradient(ellipse 80% 70% at center, black 25%, transparent 85%);
  -webkit-mask-image: radial-gradient(ellipse 80% 70% at center, black 25%, transparent 85%);
}
.bg-mesh {
  position: fixed; inset: 0; z-index: 0; pointer-events: none;
  background:
    radial-gradient(ellipse 70% 50% at 20% 8%,  rgba(65, 224, 169, 0.10), transparent 60%),
    radial-gradient(ellipse 60% 50% at 85% 90%, rgba(245, 230, 99, 0.08), transparent 60%),
    radial-gradient(ellipse 60% 45% at 50% 50%, rgba(255, 97, 102, 0.05), transparent 70%);
}

.ticker-field {
  position: fixed; inset: 0; z-index: 0; pointer-events: none;
  overflow: hidden;
}

.ticker {
  position: absolute;
  top: 0; left: 0;
  width: 220px;
  padding: 12px 14px;
  border-radius: 12px;
  background: rgba(19, 22, 32, 0.65);
  border: 1px solid var(--line-soft);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  box-shadow: 0 8px 32px rgba(0,0,0,0.4);
  opacity: 0;
  animation: ticker-float 28s linear infinite;
  will-change: transform, opacity;
}
.ticker-cat {
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--text-tertiary);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: 4px;
}
.ticker-title {
  font-size: 11.5px;
  color: var(--text-secondary);
  line-height: 1.3;
  margin-bottom: 10px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 2.6em;
}
.ticker-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.ticker-price {
  font-family: var(--font-mono);
  font-weight: 700;
  font-size: 18px;
}
.ticker-price.up   { color: var(--yes); }
.ticker-price.down { color: var(--no); }
.ticker-side {
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.1em;
  color: var(--text-tertiary);
  text-transform: uppercase;
}

@keyframes ticker-float {
  0%   { transform: translate(var(--start-x), 110vh) rotate(var(--rot)); opacity: 0; }
  8%   { opacity: 0.85; }
  92%  { opacity: 0.85; }
  100% { transform: translate(var(--end-x),  -25vh)  rotate(var(--rot)); opacity: 0; }
}

/* ------------------------------------------------------------
   Header
   ------------------------------------------------------------ */
.landing-header {
  position: relative;
  z-index: 5;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 22px 40px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
}
.brand-mark {
  width: 34px; height: 34px;
  border-radius: 8px;
  background: linear-gradient(135deg, var(--accent) 10%, #ff8a3d 60%, var(--no) 100%);
  display: grid; place-items: center;
  color: #0a0a0d;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 18px;
  transform: rotate(-6deg);
  box-shadow: 0 6px 20px rgba(245, 230, 99, 0.25);
}
.brand-name {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 22px;
  letter-spacing: -0.04em;
  color: var(--text-primary);
}
.brand.small .brand-mark { width: 28px; height: 28px; font-size: 15px; }
.brand.small .brand-name { font-size: 18px; }

.landing-nav {
  display: flex;
  align-items: center;
  gap: 4px;
}
.nav-link {
  padding: 8px 14px;
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 500;
  border-radius: 8px;
  text-decoration: none;
  transition: color 120ms ease, background 120ms ease;
}
.nav-link:hover { color: var(--text-primary); background: rgba(255,255,255,0.04); }

/* ------------------------------------------------------------
   Main / sections
   ------------------------------------------------------------ */
.landing-main {
  position: relative;
  z-index: 4;
}

.hero {
  max-width: 1100px;
  margin: 0 auto;
  padding: 60px 32px 100px;
  text-align: center;
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 999px;
  background: rgba(65, 224, 169, 0.08);
  border: 1px solid rgba(65, 224, 169, 0.25);
  color: var(--yes);
  font-family: var(--font-mono);
  font-size: 12px;
  margin-bottom: 28px;
  letter-spacing: 0.04em;
}
.dot-live {
  width: 8px; height: 8px;
  border-radius: 50%;
  background: var(--yes);
  box-shadow: 0 0 0 0 rgba(65, 224, 169, 0.6);
  animation: pulse-dot 1.8s ease-out infinite;
}

.hero-title {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: clamp(44px, 8.5vw, 108px);
  line-height: 0.94;
  letter-spacing: -0.045em;
  margin-bottom: 28px;
  color: var(--text-primary);
}
.accent-word {
  font-style: italic;
  background: linear-gradient(105deg, var(--accent) 25%, #ffb84d 55%, var(--no) 95%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  color: transparent;
}
.strikethrough {
  position: relative;
  color: var(--text-tertiary);
}
.strikethrough::after {
  content: '';
  position: absolute;
  top: 52%; left: -2%;
  width: 104%;
  height: 6px;
  background: var(--no);
  border-radius: 3px;
  transform: rotate(-3deg);
}

.hero-sub {
  font-size: clamp(15px, 1.5vw, 18px);
  line-height: 1.55;
  color: var(--text-secondary);
  max-width: 640px;
  margin: 0 auto 40px;
}
.hero-sub strong { color: var(--text-primary); font-weight: 600; }

.cta-row {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
  margin-bottom: 56px;
}
.btn-lg { padding: 14px 24px; font-size: 15px; }

/* Google sign-in button (white pill with G-mark) */
.btn-google {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: #ffffff;
  color: #1a1a1d;
  padding: 11px 20px;
  border-radius: var(--radius-md);
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 14px;
  border: 1px solid rgba(0,0,0,0.08);
  cursor: pointer;
  transition: transform 100ms ease, box-shadow 160ms ease;
}
.btn-google:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 28px rgba(245, 230, 99, 0.2), 0 4px 12px rgba(0,0,0,0.4);
}
.btn-google:active { transform: translateY(0); }
.btn-google svg { width: 18px; height: 18px; flex-shrink: 0; }
.btn-google:disabled { opacity: 0.6; cursor: not-allowed; }

.btn-google-lg {
  padding: 14px 26px;
  font-size: 15px;
  gap: 12px;
}
.btn-google-lg.is-loading {
  opacity: 0.7;
  pointer-events: none;
}

/* Trust strip */
.trust-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 36px;
  flex-wrap: wrap;
}
.trust-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  text-align: center;
}
.trust-item strong {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 24px;
  letter-spacing: -0.02em;
  color: var(--text-primary);
}
.trust-item span {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text-tertiary);
}
.trust-divider {
  width: 1px;
  height: 32px;
  background: var(--line-faint);
}

/* Sections */
.section {
  max-width: 1100px;
  margin: 0 auto;
  padding: 60px 32px;
}
.section-title {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: clamp(28px, 4vw, 44px);
  letter-spacing: -0.035em;
  color: var(--text-primary);
  margin-bottom: 8px;
  text-align: center;
}
.section-sub {
  text-align: center;
  color: var(--text-secondary);
  font-size: 15px;
  margin-bottom: 36px;
}

/* How it works */
.howto-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-top: 40px;
}
.howto-card {
  padding: 24px;
  background: rgba(19, 22, 32, 0.55);
  border: 1px solid var(--line-soft);
  border-radius: var(--radius-lg);
  backdrop-filter: blur(8px);
  transition: transform 160ms ease, border-color 160ms ease;
}
.howto-card:hover {
  transform: translateY(-3px);
  border-color: var(--line-medium);
}
.howto-num {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--accent);
  letter-spacing: 0.1em;
  margin-bottom: 16px;
}
.howto-card h3 {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 20px;
  letter-spacing: -0.02em;
  color: var(--text-primary);
  margin-bottom: 10px;
}
.howto-card p {
  font-size: 14px;
  line-height: 1.55;
  color: var(--text-secondary);
}

/* Market preview cards */
.preview-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}
.preview-card {
  padding: 18px;
  background: rgba(19, 22, 32, 0.6);
  border: 1px solid var(--line-soft);
  border-radius: var(--radius-md);
  backdrop-filter: blur(8px);
}
.pc-cat {
  font-family: var(--font-mono);
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-tertiary);
  margin-bottom: 6px;
}
.pc-title {
  font-size: 14px;
  color: var(--text-primary);
  line-height: 1.4;
  margin-bottom: 16px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 2.8em;
}
.pc-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.pc-side {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding: 8px 12px;
  border-radius: 8px;
  font-family: var(--font-mono);
  font-size: 11px;
}
.pc-side span { letter-spacing: 0.08em; }
.pc-side strong { font-size: 15px; font-weight: 700; }
.pc-side.yes { background: rgba(65, 224, 169, 0.08); color: var(--yes); }
.pc-side.no  { background: rgba(255, 97, 102, 0.08); color: var(--no); }

/* Footer */
.landing-footer {
  position: relative;
  z-index: 4;
  padding: 32px 40px;
  border-top: 1px solid var(--line-faint);
  margin-top: 40px;
}
.footer-row {
  max-width: 1100px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 24px;
  justify-content: space-between;
}
.disclaimer {
  font-family: var(--font-mono);
  font-size: 11px;
  line-height: 1.5;
  color: var(--text-tertiary);
  max-width: 600px;
  text-align: right;
}

/* Setup banner */
.setup-banner {
  position: fixed;
  bottom: 20px; left: 50%;
  transform: translateX(-50%);
  z-index: 1000;
  max-width: 600px;
  width: calc(100% - 40px);
  background: rgba(245, 230, 99, 0.1);
  border: 1px solid rgba(245, 230, 99, 0.35);
  color: var(--accent);
  padding: 14px 20px;
  border-radius: var(--radius-md);
  backdrop-filter: blur(10px);
  box-shadow: 0 12px 40px rgba(0,0,0,0.5);
}
.setup-banner-inner {
  display: flex; flex-wrap: wrap; gap: 6px;
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 1.4;
}
.setup-banner-inner code {
  background: rgba(245, 230, 99, 0.15);
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 11px;
}
.setup-banner.flash {
  animation: setup-flash 0.5s ease 2;
}
@keyframes setup-flash {
  0%, 100% { box-shadow: 0 12px 40px rgba(0,0,0,0.5); }
  50%      { box-shadow: 0 0 0 4px rgba(245, 230, 99, 0.4), 0 12px 40px rgba(0,0,0,0.5); }
}

.err-banner {
  position: fixed;
  top: 80px; left: 50%;
  transform: translateX(-50%);
  z-index: 1001;
  max-width: 500px;
  background: rgba(255, 97, 102, 0.12);
  border: 1px solid rgba(255, 97, 102, 0.4);
  color: var(--no);
  padding: 12px 18px;
  border-radius: var(--radius-md);
  font-size: 14px;
  font-family: var(--font-mono);
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(0,0,0,0.5);
}

/* ------------------------------------------------------------
   Responsive
   ------------------------------------------------------------ */
@media (max-width: 980px) {
  .howto-grid { grid-template-columns: repeat(2, 1fr); }
  .preview-grid { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 700px) {
  .landing-header { padding: 16px 20px; }
  .nav-link:not(:last-child) { display: none; }
  .hero { padding: 32px 20px 60px; }
  .trust-row { gap: 20px; }
  .trust-divider { display: none; }
  .section { padding: 40px 20px; }
  .footer-row { flex-direction: column; align-items: flex-start; gap: 12px; }
  .disclaimer { text-align: left; }
  .ticker { width: 180px; padding: 10px 12px; }
}
@media (max-width: 560px) {
  .howto-grid { grid-template-columns: 1fr; }
  .preview-grid { grid-template-columns: 1fr; }
}
