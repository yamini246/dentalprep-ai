import { useState } from 'react'
import './App.css'

const URGENCY_CONFIG = {
  routine: { label: 'Routine Visit', color: '#22c55e', bg: '#f0fdf4', desc: 'Schedule at your convenience' },
  soon: { label: 'See Dentist Soon', color: '#f59e0b', bg: '#fffbeb', desc: 'Within the next week' },
  urgent: { label: 'Urgent Care Needed', color: '#ef4444', bg: '#fef2f2', desc: 'See a dentist today' },
}

const EXAMPLE_CONCERNS = [
  "My tooth hurts when I drink cold water",
  "My gums bleed every time I brush",
  "I have a sharp pain in my back molar",
  "There's a white spot on my gum that won't go away",
]

export default function App() {
  const [concern, setConcern] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const analyze = async () => {
    if (concern.trim().length < 5) {
      setError('Please describe your concern in a bit more detail.')
      return
    }
    setLoading(true)
    setError('')
    setResult(null)

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ concern }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Something went wrong')
      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setConcern('')
    setResult(null)
    setError('')
  }

  const urgency = result ? (URGENCY_CONFIG[result.urgency] || URGENCY_CONFIG.routine) : null

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">🦷</span>
            <span className="logo-text">DentalPrep AI</span>
          </div>
          <p className="tagline">Understand your dental concern before you see the dentist</p>
        </div>
      </header>

      <main className="main">
        {!result ? (
          <div className="input-section">
            <div className="card input-card">
              <h2>What's bothering you?</h2>
              <p className="subtitle">
                Describe your dental concern and get instant guidance — what it might mean,
                what to expect at your appointment, and exactly what to ask your dentist.
              </p>

              <textarea
                className="concern-input"
                placeholder="e.g. My tooth hurts when I eat something cold, and the pain lasts about 30 seconds..."
                value={concern}
                onChange={e => setConcern(e.target.value)}
                rows={4}
                maxLength={500}
              />
              <div className="char-count">{concern.length}/500</div>

              {error && <div className="error-msg">⚠️ {error}</div>}

              <button
                className="analyze-btn"
                onClick={analyze}
                disabled={loading || concern.trim().length < 5}
              >
                {loading ? (
                  <span className="loading-content">
                    <span className="spinner" />
                    Analyzing your concern...
                  </span>
                ) : 'Analyze My Concern →'}
              </button>
            </div>

            <div className="examples-section">
              <p className="examples-label">Try an example:</p>
              <div className="examples-grid">
                {EXAMPLE_CONCERNS.map(ex => (
                  <button key={ex} className="example-btn" onClick={() => setConcern(ex)}>
                    {ex}
                  </button>
                ))}
              </div>
            </div>

            <p className="disclaimer">
              <strong>Disclaimer:</strong> DentalPrep AI provides general guidance only.
              It is not a substitute for professional dental advice, diagnosis, or treatment.
            </p>
          </div>
        ) : (
          <div className="results-section">
            <div className="concern-recap">
              <span className="concern-label">Your concern:</span>
              <span className="concern-text">"{concern}"</span>
            </div>

            <div className="urgency-banner" style={{ background: urgency.bg, borderColor: urgency.color }}>
              <div className="urgency-dot" style={{ background: urgency.color }} />
              <div>
                <div className="urgency-title" style={{ color: urgency.color }}>{urgency.label}</div>
                <div className="urgency-desc">{urgency.desc}</div>
              </div>
            </div>

            <div className="results-grid">
              <div className="result-card">
                <div className="result-icon">🔍</div>
                <h3>Likely Cause</h3>
                <p>{result.likely_cause}</p>
              </div>

              <div className="result-card">
                <div className="result-icon">🏥</div>
                <h3>What to Expect</h3>
                <p>{result.what_to_expect}</p>
              </div>

              <div className="result-card questions-card">
                <div className="result-icon">💬</div>
                <h3>Questions to Ask Your Dentist</h3>
                <ol className="questions-list">
                  {result.questions_to_ask.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ol>
              </div>

              <div className="result-card">
                <div className="result-icon">🏠</div>
                <h3>Aftercare Tips</h3>
                <p>{result.aftercare_tips}</p>
              </div>
            </div>

            <button className="reset-btn" onClick={reset}>
              ← Analyze another concern
            </button>

            <p className="disclaimer">
              <strong>Disclaimer:</strong> This is general guidance only.
              Always consult a licensed dentist for diagnosis and treatment.
            </p>
          </div>
        )}
      </main>

      <footer className="footer">
        <p>Built by <strong>Yamini Meshram</strong> · Claude Code · Groq AI</p>
      </footer>
    </div>
  )
}
