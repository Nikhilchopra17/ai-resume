import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../hooks/useTheme'

const FEATURES = [
  { title: 'Contextual AI Tailoring', desc: 'Extract target keywords from JDs and generate quantified impact bullet points.', tag: 'Intelligence', icon: '✦' },
  { title: 'Live Split-Pane Studio', desc: 'Inspect diffs in real time with drag-and-drop section ordering and 4 clean layout templates.', tag: 'Craft', icon: '❖' },
  { title: 'Pipeline Tracker', desc: 'Track interviews, offers, match scores, and interview stages in a unified workspace.', tag: 'Workflow', icon: '◈' },
  { title: 'Zero-Distraction Print View', desc: 'Built-in @media print engine strips browser chrome and renders clean vector exports.', tag: 'Export', icon: '⎘' },
]

const STEPS = [
  { step: '01', title: 'Maintain your Master Base', text: 'Keep one source of truth for work history, metrics, and core stack.' },
  { step: '02', title: 'Simulate & Tailor in Seconds', text: 'Analyze the JD, align keywords, and restructure bullet points.' },
  { step: '03', title: 'Export & Track Stages', text: 'Print clean PDFs and organize your pipeline across active stages.' },
]

const TEMPLATES = [
  { name: 'Classic Editorial', tag: 'Serif', desc: 'Centered, traditional, balanced margins for corporate & legal' },
  { name: 'Modern Split', tag: 'Two-Column', desc: 'Sidebar for fast scanning of skills, contact, and education' },
  { name: 'Minimal Swiss', tag: 'Monochrome', desc: 'High whitespace, uppercase grid alignment for designers' },
  { name: 'Technical Tagged', tag: 'Engineering', desc: 'Monospace syntax and compact stack tags for developers' },
]

const FAQS = [
  {
    q: 'Does it store my data on external servers?',
    a: 'No. All resumes, edits, and application pipelines are stored locally in your browser storage (localStorage) for complete privacy.'
  },
  {
    q: 'Can I export to PDF directly without weird margins?',
    a: 'Yes. The preview view includes custom print stylesheets that strip sidebars, navigation, and background artifacts for pixel-perfect exports.'
  },
  {
    q: 'Can I create multiple tailored variants for different companies?',
    a: 'Yes. You can duplicate your base resume into as many variants as you need (e.g., Stripe, Notion, Linear) and compare diffs side-by-side.'
  },
  {
    q: 'How does the ATS keyword matcher work?',
    a: 'It parses raw job descriptions to extract required skills, tools, and experience level, scoring your active resume bullet points against them.'
  },
  {
    q: 'Is there a limit on how many jobs I can track?',
    a: 'There are no limits. You can log unlimited job applications, interview stages, notes, and custom match scores.'
  },
]

function Landing() {
  const navigate = useNavigate()
  const [theme, toggleTheme] = useTheme()
  const [faqOpen, setFaqOpen] = useState(null)
  const [contactSubmitted, setContactSubmitted] = useState(false)

  const handleContactSubmit = (e) => {
    e.preventDefault()
    setContactSubmitted(true)
    e.target.reset()
    setTimeout(() => setContactSubmitted(false), 4000)
  }

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col selection:bg-accent selection:text-paper">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-accent animate-pulse" />
            <span className="font-serif text-xl font-medium tracking-tight">AI Resume</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={toggleTheme} className="text-warmgray hover:text-ink w-8 h-8 flex items-center justify-center border border-border rounded-full text-xs cursor-pointer">
              {theme === 'light' ? '☾' : '☀'}
            </button>
            <button onClick={() => navigate('/dashboard')} className="text-xs sm:text-sm px-4 py-2 border border-accent bg-accent text-paper hover:opacity-90 cursor-pointer">
              Open Dashboard →
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-16 sm:pt-20 pb-12">
        <div className="max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-status-interview-bg text-status-interview-text text-xs font-medium tracking-wide uppercase border border-status-interview-text/20 rounded-full">
            <span>●</span><span>Tailored Application Studio</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-6xl leading-[1.1]">Stop sending generic resumes into the void.</h1>
          <p className="text-lg text-warmgray leading-relaxed max-w-2xl">
            Manage your master base resume, tailor bullet points to target job descriptions with precision, and track your application pipeline.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button onClick={() => navigate('/dashboard')} className="text-sm px-6 py-3 border border-accent bg-accent text-paper hover:opacity-90 cursor-pointer font-medium">
              Get Started for Free
            </button>
            <button onClick={() => navigate('/resume')} className="text-sm px-6 py-3 border border-border text-ink hover:bg-card cursor-pointer">
              View Base Resumes
            </button>
          </div>
        </div>

        {/* Diff Teaser Card */}
        <div className="mt-12 border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-border pb-3 mb-4 text-xs font-mono">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-status-rejected-text" />
              <span className="w-2.5 h-2.5 rounded-full bg-status-applied-text" />
              <span className="w-2.5 h-2.5 rounded-full bg-status-offer-text" />
              <span className="text-warmgray ml-2">Live Comparison / Diff Engine</span>
            </div>
            <span className="text-status-offer-text bg-status-offer-bg px-2 py-0.5 border border-status-offer-text/30 font-medium">
              +38% ATS Match
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div className="p-3.5 bg-paper/60 border border-border space-y-1.5">
              <span className="text-warmgray text-[10px] font-bold uppercase block">// Standard Base</span>
              <p className="text-warmgray line-through">"Worked on frontend features for the web app and fixed bugs in checkout."</p>
            </div>
            <div className="p-3.5 bg-paper border border-accent/40 space-y-1.5">
              <span className="text-accent text-[10px] font-bold uppercase block">// AI-Tailored Output</span>
              <p className="text-ink">"Architected checkout pipeline using React & TS, reducing latency by 40% and increasing conversions by 8%."</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Flow */}
      <section className="border-y border-border bg-card/50 py-14">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="font-serif text-2xl sm:text-3xl text-ink mb-8">Built for velocity.</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map(s => (
              <div key={s.step} className="space-y-2">
                <div className="font-serif text-3xl text-warmgray/40">{s.step}</div>
                <h3 className="font-serif text-base font-medium text-ink">{s.title}</h3>
                <p className="text-xs text-warmgray leading-relaxed">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="font-serif text-2xl sm:text-3xl text-ink mb-8">Core Capabilities</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map((f, i) => (
            <div key={i} className="bg-card border border-border p-5 hover:-translate-y-0.5 hover:border-ink/50 transition-all">
              <div className="text-xl text-accent mb-2">{f.icon}</div>
              <span className="text-[10px] text-warmgray uppercase font-semibold block mb-1">{f.tag}</span>
              <h3 className="font-serif text-sm text-ink mb-1.5">{f.title}</h3>
              <p className="text-xs text-warmgray leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Template Showcase */}
      <section className="border-t border-border bg-card/30 py-14">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex justify-between items-end mb-8">
            <h2 className="font-serif text-2xl sm:text-3xl text-ink"> Layout Engines</h2>
            <button onClick={() => navigate('/resume')} className="text-xs text-accent hover:underline cursor-pointer">
              Test in editor →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {TEMPLATES.map((t, i) => (
              <div key={i} className="bg-card border border-border p-4 space-y-2">
                <span className="text-[10px] px-2 py-0.5 bg-paper border border-border font-mono">{t.tag}</span>
                <h3 className="font-serif text-sm font-medium">{t.name}</h3>
                <p className="text-xs text-warmgray">{t.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Side-by-Side: FAQ (Left) & Contact Us (Right) */}
      <section className="border-t border-border py-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
            {/* Left: FAQ + Direct Support Info */}
            <div className="flex flex-col justify-between space-y-6">
              <div>
                <span className="text-xs uppercase tracking-wider text-warmgray font-semibold block mb-1">Support</span>
                <h2 className="font-serif text-2xl sm:text-3xl text-ink mb-6">Frequently Asked Questions</h2>
                <div className="space-y-2.5">
                  {FAQS.map((faq, i) => (
                    <div key={i} className="bg-card border border-border transition-colors">
                      <button
                        onClick={() => setFaqOpen(faqOpen === i ? null : i)}
                        className="w-full text-left px-4 py-3.5 text-sm font-medium text-ink flex justify-between items-center cursor-pointer hover:bg-paper"
                      >
                        <span>{faq.q}</span>
                        <span className="text-warmgray ml-2 text-base font-normal">{faqOpen === i ? '−' : '+'}</span>
                      </button>
                      {faqOpen === i && (
                        <div className="px-4 pb-3.5 text-xs text-warmgray border-t border-border/50 pt-2.5 leading-relaxed bg-paper/40">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Direct Support & Quick Info Box */}
              <div className="bg-card border border-border p-4.5 text-xs text-warmgray flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                <div>
                  <div className="font-medium text-ink flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-status-offer-text" />
                    <span>Direct Support Channel</span>
                  </div>
                  <div className="mt-0.5 text-[11px]">Average response time: &lt; 24 hours</div>
                </div>
                <div className="text-ink font-mono text-[11px] bg-paper px-2.5 py-1.5 border border-border self-start sm:self-auto">
                  support@airesume.dev
                </div>
              </div>
            </div>

            {/* Right: Contact Us Form */}
            <div className="bg-card border border-border p-6 shadow-xs h-full flex flex-col justify-between">
              <div>
                <span className="text-xs uppercase tracking-wider text-accent font-semibold block mb-1">Get in touch</span>
                <h2 className="font-serif text-2xl text-ink mb-2">Have questions or feedback?</h2>
                <p className="text-xs text-warmgray mb-5">
                  Drop us a message, report a bug, or suggest a new template layout.
                </p>

                <form onSubmit={handleContactSubmit} className="space-y-3.5">
                  <div>
                    <label className="text-xs text-warmgray block mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Alex Morgan"
                      className="w-full border border-border px-3 py-2 text-sm bg-paper text-ink focus:outline-none focus:border-accent"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-warmgray block mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="alex@example.com"
                      className="w-full border border-border px-3 py-2 text-sm bg-paper text-ink focus:outline-none focus:border-accent"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-warmgray block mb-1">Message / Concern</label>
                    <textarea
                      rows={4}
                      required
                      placeholder="Share your feedback, bug report, or questions..."
                      className="w-full border border-border px-3 py-2 text-sm bg-paper text-ink focus:outline-none focus:border-accent resize-none"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="submit"
                      className="text-xs sm:text-sm px-5 py-2.5 border border-accent bg-accent text-paper hover:opacity-90 transition-opacity cursor-pointer font-medium shadow-xs"
                    >
                      Send Message →
                    </button>
                    {contactSubmitted && (
                      <span className="text-xs text-status-offer-text font-medium">✓ Message sent successfully!</span>
                    )}
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-5 mt-auto text-xs text-warmgray">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-3">
          <div>AI Resume · Targeted Application Studio</div>
          <div className="flex gap-4">
            <button onClick={() => navigate('/dashboard')} className="hover:text-ink cursor-pointer">Dashboard</button>
            <button onClick={() => navigate('/applications')} className="hover:text-ink cursor-pointer">Applications</button>
            <button onClick={() => navigate('/settings')} className="hover:text-ink cursor-pointer">Settings</button>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Landing