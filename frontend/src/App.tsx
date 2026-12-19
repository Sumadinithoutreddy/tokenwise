import './App.css'

function App() {
  const features = [
    {
      icon: '💰',
      title: 'Cost Analysis',
      description:
        'Understand how much you spend on LLM APIs every month.',
    },
    {
      icon: '⚡',
      title: 'Smart Recommendations',
      description:
        'Discover cost-effective AI models for your workload.',
    },
    {
      icon: '📊',
      title: 'Savings Insights',
      description:
        'Explore potential savings through caching, batching and routing.',
    },
  ]

  return (
    <div className="app">
      <header className="navbar">
        <a className="logo" href="#">
          ⚡ TokenWise
        </a>

        <nav aria-label="Main navigation">
          <a href="#features">Features</a>
          <a href="#optimizer">Get Started</a>
        </nav>
      </header>

      <main>
        <section className="hero">
          <span className="hero-label">
            FREE LLM COST OPTIMIZER
          </span>

          <h1>
            Spend less on AI.
            <br />
            <span>Build more.</span>
          </h1>

          <p>
            Analyze your LLM usage, compare AI models
            and discover potential API cost savings
            without compromising your quality requirements.
          </p>

          <a className="primary-button" href="#optimizer">
            Calculate My Savings →
          </a>

          <p className="hero-note">
            Free to use · No login required
          </p>
        </section>

        <section className="features" id="features">
          <h2>Make every token count</h2>

          <div className="feature-grid">
            {features.map((feature) => (
              <article
                className="feature-card"
                key={feature.title}
              >
                <span
                  className="feature-icon"
                  aria-hidden="true"
                >
                  {feature.icon}
                </span>

                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="optimizer" id="optimizer">
          <h2>Analyze your workload</h2>

          <p>
            Tell us how you use AI models to discover
            potential cost savings.
          </p>

          <div className="workload-placeholder">
            Workload input form coming next.
          </div>
        </section>
      </main>

      <footer>
        <p>© 2026 TokenWise | LLM Cost Optimizer</p>
      </footer>
    </div>
  )
}

export default App
