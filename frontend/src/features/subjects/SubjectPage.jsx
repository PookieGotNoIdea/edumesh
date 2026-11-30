
import { useParams, Link } from 'react-router-dom'
import './SubjectPage.css'

const subjectData = {
  DBMS: {
    name: 'Database Management',
    description: 'Understand databases, SQL and data management.',
    topics: [
      'Introduction to Database Systems',
      'Database Architecture',
      'Entity Relationship Model',
      'Relational Database Model',
      'SQL Fundamentals',
      'Normalization',
    ],
  },
  AP: {
    name: 'Advanced Programming',
    description: 'Explore modern programming and application development.',
    topics: [
      'Programming Fundamentals',
      'Object Oriented Programming',
      'JavaScript Fundamentals',
      'Node.js and Express',
      'API Development',
    ],
  },
  CN: {
    name: 'Computer Networks',
    description: 'Learn networking concepts and communication protocols.',
    topics: [
      'Introduction to Networks',
      'Network Topologies',
      'OSI Model',
      'TCP/IP Protocol',
      'Network Security',
    ],
  },
  DSA: {
    name: 'Data Structures',
    description: 'Learn data structures and problem-solving techniques.',
    topics: [
      'Introduction to Data Structures',
      'Arrays and Linked Lists',
      'Stacks and Queues',
      'Trees',
      'Sorting and Searching',
    ],
  },
}

function SubjectPage() {
  const { subjectCode } = useParams()
  const subject = subjectData[subjectCode]

  if (!subject) {
    return (
      <main className="subject-page">
        <h1>Subject not found</h1>
        <Link to="/learning-hub" className="back-link">
          ← Back to Learning Hub
        </Link>
      </main>
    )
  }

  return (
    <main className="subject-page">
      <Link to="/learning-hub" className="back-link">
        ← Back to Learning Hub
      </Link>

      <header className="subject-banner">
        <span>SUBJECT OVERVIEW</span>
        <h1>{subject.name}</h1>
        <p>{subject.description}</p>

        <div className="subject-summary">
          <span>📚 {subject.topics.length} Topics</span>
          <span>🎓 Student Learning Space</span>
        </div>
      </header>

      <section className="topic-section">
        <div className="topic-heading">
          <div>
            <h2>Course Topics</h2>
            <p>Explore the topics covered in this subject.</p>
          </div>
          <span>{subject.topics.length} topics</span>
        </div>

        <div className="topic-list">
          {subject.topics.map((topic, index) => {
            const topicSlug = topic
              .toLowerCase()
              .replaceAll(' ', '-')

            return (
              <Link
                to={`/topics/${topicSlug}`}
                className="topic-card"
                key={topic}
              >
                <div className="topic-number">
                  {String(index + 1).padStart(2, '0')}
                </div>

                <div className="topic-info">
                  <h3>{topic}</h3>
                  <p>Learning material and shared resources</p>
                </div>

                <span className="topic-arrow">→</span>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="subject-resources">
        <h2>Learning Resources 📄</h2>
        <p>
          Notes, study materials and resources shared by students
          will appear here.
        </p>

        <div className="resource-placeholder">
          <span>📂</span>
          <strong>Resources coming soon</strong>
          <p>We will add shared notes and study materials here.</p>
        </div>
      </section>
    </main>
  )
}

export default SubjectPage
