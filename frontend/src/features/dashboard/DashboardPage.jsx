import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import './DashboardPage.css'

const stats = [
  { icon: '📚', value: '12', label: 'Topics completed', color: 'purple' },
  { icon: '🎯', value: '68%', label: 'Learning progress', color: 'teal' },
  { icon: '📄', value: '5', label: 'Resources shared', color: 'orange' },
  { icon: '🔥', value: '7 days', label: 'Learning streak', color: 'pink' },
]

const subjects = [
  { name: 'Database Management', detail: '8 of 12 topics completed', progress: 68, color: 'purple' },
  { name: 'Advanced Programming', detail: '5 of 10 topics completed', progress: 50, color: 'teal' },
  { name: 'Computer Networks', detail: '3 of 8 topics completed', progress: 38, color: 'orange' },
]

const activities = [
  { icon: '✅', title: 'Completed SQL Fundamentals', time: 'Today · 10:30 AM' },
  { icon: '📤', title: 'Shared a Database Management resource', time: 'Yesterday · 4:15 PM' },
  { icon: '🏆', title: 'Scored 85% in a practice quiz', time: 'Yesterday · 11:20 AM' },
]

function DashboardPage() {
  const { user, logout } = useAuth()
  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="brand">
          <span>✦</span> EduMesh
        </div>

        <p className="sidebar-label">MAIN MENU</p>

        <nav className="sidebar-nav">
          <Link className="nav-item active" to="/dashboard">
            ▦ <span>Dashboard</span>
          </Link>

          <Link className="nav-item" to="/learning-hub">
            📚 <span>Learning Hub</span>
          </Link>

          <Link className="nav-item" to="/resources">
            📄 <span>My Resources</span>
          </Link>

          <Link className="nav-item" to="/quizzes">
            ✎ <span>Quizzes</span>
          </Link>

          <Link className="nav-item" to="/progress">
            📈 <span>My Progress</span>
          </Link>

          <Link className="nav-item" to="/notifications">
            🔔 <span>Notifications</span>
          </Link>
        </nav>


        <div className="sidebar-bottom">
          <div className="help-card">
            <span>💡</span>
            <strong>Keep learning!</strong>
            <p>Small steps lead to big achievements.</p>
          </div>

          <div className="profile-mini">
            <div className="avatar">
              {user?.name?.charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{user?.name}</strong>
              <small>
                {user?.role === "STUDENT"
                  ? "Student account"
                  : "Moderator account"}
              </small>
            </div>
          </div>
        </div>
      </aside>


      <main className="dashboard-main">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / Dashboard</span>
            <h2>Dashboard</h2>
          </div>

          
<div className="topbar-right">
  <Link
    to="/notifications"
    className="notification-button"
    aria-label="Notifications"
  >
    ♧
  </Link>

  <div className="top-avatar">
    {user?.name?.charAt(0).toUpperCase()}
  </div>

  <button
    type="button"
    onClick={async () => {
      await logout();
    }}
    className="logout-button"
  >
    Logout
  </button>
</div>

        </header>

        <section className="welcome-banner">
          <div>
            <span className="eyebrow">
              MONDAY, YOUR LEARNING JOURNEY CONTINUES
            </span>

            <h1>Welcome back, {user?.name?.split(" ")[0]}! 👋</h1>

            <p>
              Ready to learn something new today? Let's make it count.
            </p>

            <Link to="/learning-hub" className="primary-button">
              Explore Learning Hub <span>→</span>
            </Link>
          </div>

          <div className="welcome-art">🎓</div>
        </section>

        <section className="stats-grid" aria-label="Learning statistics">
          {stats.map((stat) => (
            <article className="stat-card" key={stat.label}>
              <div className={`stat-icon ${stat.color}`}>
                {stat.icon}
              </div>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </article>
          ))}
        </section>

        <div className="content-grid">
          <section className="panel subjects-panel">
            <div className="section-heading">
              <div>
                <h3>Continue learning</h3>
                <p>Pick up where you left off</p>
              </div>

              <Link to="/learning-hub">View all →</Link>
            </div>

            <div className="subject-list">
              {subjects.map((subject) => (
                <article className="subject-card" key={subject.name}>
                  <div className="subject-top">
                    <div className={`subject-icon ${subject.color}`}>
                      📘
                    </div>

                    <div className="subject-info">
                      <strong>{subject.name}</strong>
                      <span>{subject.detail}</span>
                    </div>

                    <strong className="percentage">
                      {subject.progress}%
                    </strong>
                  </div>

                  <div className="progress-track">
                    <div
                      className={`progress-fill ${subject.color}`}
                      style={{ width: `${subject.progress}%` }}
                    />
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="panel activity-panel">
            <div className="section-heading">
              <div>
                <h3>Recent activity</h3>
                <p>Your latest achievements</p>
              </div>

              <span className="activity-dot">●</span>
            </div>

            <div className="activity-list">
              {activities.map((activity) => (
                <article className="activity-item" key={activity.title}>
                  <div className="activity-icon">
                    {activity.icon}
                  </div>

                  <div>
                    <strong>{activity.title}</strong>
                    <span>{activity.time}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>

        <section className="quick-actions">
          <div>
            <h3>Ready for your next step?</h3>
            <p>
              Explore resources, practise questions and grow your knowledge.
            </p>
          </div>

          <div className="quick-buttons">
            <Link to="/learning-hub" className="secondary-button">
              📚 Browse subjects
            </Link>

            <Link to="/progress" className="secondary-button">
              📊 View progress
            </Link>
          </div>
        </section>

        <footer className="dashboard-footer">
          <span>© 2026 EduMesh</span>
          <span>Learn Together. Grow Together. ✦</span>
        </footer>
      </main>
    </div>
  )
}

export default DashboardPage
