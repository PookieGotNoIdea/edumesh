
import { Link } from 'react-router-dom'
import './LearningHubPage.css'

const subjects = [
  {
    icon: '🗄️',
    name: 'Database Management',
    code: 'DBMS',
    topics: 12,
    description: 'Learn database concepts, SQL, queries and data management.',
    color: 'purple',
  },
  {
    icon: '💻',
    name: 'Advanced Programming',
    code: 'AP',
    topics: 10,
    description: 'Explore programming concepts, algorithms and application development.',
    color: 'blue',
  },
  {
    icon: '🌐',
    name: 'Computer Networks',
    code: 'CN',
    topics: 8,
    description: 'Understand networking, protocols and communication systems.',
    color: 'orange',
  },
  {
    icon: '📊',
    name: 'Data Structures',
    code: 'DSA',
    topics: 14,
    description: 'Practise arrays, linked lists, trees and algorithms.',
    color: 'pink',
  },
]

function LearningHubPage() {
  return (
    <main className="learning-page">
      <header className="learning-header">
        <div>
          <span className="learning-breadcrumb">
            Workspace / Learning Hub
          </span>
          <h1>Learning Hub 📚</h1>
          <p>
            Explore subjects, learn together and grow your knowledge.
          </p>
        </div>

        <div className="learning-header-icon">🎓</div>
      </header>

      <section className="learning-search">
        <div>
          <h2>What do you want to learn today?</h2>
          <p>Discover subjects and explore learning materials.</p>
        </div>

        <input
          type="search"
          placeholder="🔍 Search subjects..."
        />
      </section>

      <section className="learning-subjects">
        <div className="learning-section-title">
          <div>
            <h2>Explore subjects</h2>
            <p>Choose a subject to get started.</p>
          </div>

          <span>{subjects.length} subjects available</span>
        </div>

        <div className="subject-grid">
          {subjects.map((subject) => (
            <article
              className="learning-subject-card"
              key={subject.code}
            >
              <div className={`learning-subject-icon ${subject.color}`}>
                {subject.icon}
              </div>

              <span className="subject-code">{subject.code}</span>

              <h3>{subject.name}</h3>

              <p>{subject.description}</p>

              <div className="subject-card-bottom">
                <span>📖 {subject.topics} topics</span>

                <Link
                  to={`/subjects/${subject.code}`}
                  className="explore-link"
                >
                  Explore →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer className="learning-footer">
        Learn Together. Grow Together. ✦
      </footer>
    </main>
  )
}

export default LearningHubPage
