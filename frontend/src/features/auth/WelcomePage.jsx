
import { Link } from 'react-router-dom'
import './WelcomePage.css'

function WelcomePage() {
  return (
    <main className="welcome-page">
      <nav className="welcome-nav">
        <Link to="/" className="welcome-brand">
          <span>✦</span> EduMesh
        </Link>

        <div className="welcome-nav-links">
          <Link to="/login" className="nav-login">
            Login
          </Link>
          <Link to="/signup" className="nav-signup">
            Get Started →
          </Link>
        </div>
      </nav>

      <section className="welcome-hero">
        <div className="welcome-hero-content">
          <span className="welcome-tag">
            ✦ YOUR LEARNING COMMUNITY
          </span>

          <h1>
            Learn Together.
            <br />
            <span>Grow Together.</span>
          </h1>

          <p>
            Welcome to EduMesh, a collaborative learning
            platform built for NST students. Discover resources,
            share knowledge and grow together.
          </p>

          <div className="welcome-actions">
            <Link to="/signup" className="hero-primary">
              Create Your Account →
            </Link>

            <Link to="/login" className="hero-secondary">
              Already a member? Login
            </Link>
          </div>

          <div className="welcome-highlights">
            <span>📚 Shared Learning</span>
            <span>🤝 Student Community</span>
            <span>🎯 Track Progress</span>
          </div>
        </div>

        <div className="welcome-illustration">
          <div className="illustration-card">
            <span className="illustration-icon">🎓</span>
            <h3>Learn Without Limits</h3>
            <p>Knowledge grows when shared.</p>

            <div className="illustration-stats">
              <div>
                <strong>Learn</strong>
                <span>Explore subjects</span>
              </div>
              <div>
                <strong>Share</strong>
                <span>Exchange resources</span>
              </div>
              <div>
                <strong>Grow</strong>
                <span>Track achievements</span>
              </div>
            </div>
          </div>

          <div className="floating-icon floating-one">📚</div>
          <div className="floating-icon floating-two">💡</div>
        </div>
      </section>

      <footer className="welcome-footer">
        <span>© 2026 EduMesh</span>
        <span>Built for students, powered by collaboration. ✦</span>
      </footer>
    </main>
  )
}

export default WelcomePage
