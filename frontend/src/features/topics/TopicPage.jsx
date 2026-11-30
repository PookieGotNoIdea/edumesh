
import { useParams, Link } from 'react-router-dom'
import './TopicPage.css'

const topicData = {
  'sql-fundamentals': {
    title: 'SQL Fundamentals',
    subject: 'Database Management',
    subjectCode: 'DBMS',
    duration: '45 minutes',
    level: 'Beginner',
    description:
      'Learn the fundamentals of SQL and understand how to interact with relational databases.',
    sections: [
      {
        title: 'What is SQL?',
        content:
          'SQL (Structured Query Language) is used to communicate with relational databases. It allows users to store, retrieve, update and manage data.',
      },
      {
        title: 'Basic SQL Commands',
        content:
          'SELECT retrieves data, INSERT adds new records, UPDATE modifies existing records and DELETE removes records from a table.',
      },
      {
        title: 'Understanding SELECT',
        content:
          'The SELECT statement is used to retrieve information from a database table. For example: SELECT * FROM Students;',
      },
    ],
    example: 'SELECT * FROM Students;',
  },

  'database-architecture': {
    title: 'Database Architecture',
    subject: 'Database Management',
    subjectCode: 'DBMS',
    duration: '35 minutes',
    level: 'Intermediate',
    description:
      'Understand the structure of database systems and how their components work together.',
    sections: [
      {
        title: 'Introduction',
        content:
          'Database architecture describes how a database system is structured and how users interact with stored information.',
      },
      {
        title: 'Three-Level Architecture',
        content:
          'The three levels are external, conceptual and internal. They separate user views from logical and physical data storage.',
      },
    ],
  },

  'programming-fundamentals': {
    title: 'Programming Fundamentals',
    subject: 'Advanced Programming',
    subjectCode: 'AP',
    duration: '40 minutes',
    level: 'Beginner',
    description:
      'Build a foundation in programming concepts, variables, conditions and loops.',
    sections: [
      {
        title: 'Introduction to Programming',
        content:
          'Programming is the process of writing instructions that a computer can execute to perform specific tasks.',
      },
      {
        title: 'Variables and Data Types',
        content:
          'Variables store information. Common data types include strings, numbers, booleans and arrays.',
      },
    ],
  },
}

const resources = [
  { name: 'Topic Study Notes.pdf', type: 'PDF', size: '1.2 MB' },
  { name: 'Practice Questions.pdf', type: 'PDF', size: '850 KB' },
  { name: 'Lecture Slides.pdf', type: 'PDF', size: '2.4 MB' },
]

function TopicPage() {
  const { topicSlug } = useParams()
  const topic = topicData[topicSlug]

  if (!topic) {
    return (
      <main className="topic-page">
        <h1>Topic not found</h1>
        <p>Sorry, this topic is not available yet.</p>
        <Link to="/learning-hub" className="topic-back-link">
          ← Return to Learning Hub
        </Link>
      </main>
    )
  }

  return (
    <main className="topic-page">
      <Link
        to={`/subjects/${topic.subjectCode}`}
        className="topic-back-link"
      >
        ← Back to {topic.subject}
      </Link>

      <header className="topic-banner">
        <span>{topic.subject.toUpperCase()}</span>
        <h1>{topic.title}</h1>
        <p>{topic.description}</p>

        <div className="topic-meta">
          <span>⏱ {topic.duration}</span>
          <span>📊 {topic.level}</span>
          <span>📚 Learning Material</span>
        </div>
      </header>

      <div className="topic-content-grid">
        <section className="topic-main-content">
          <div className="topic-section-heading">
            <h2>Topic Overview</h2>
            <p>Study the concepts covered in this topic.</p>
          </div>

          {topic.sections.map((section, index) => (
            <article className="lesson-card" key={section.title}>
              <span>SECTION {index + 1}</span>
              <h3>{section.title}</h3>
              <p>{section.content}</p>
            </article>
          ))}

          {topic.example && (
            <section className="topic-code-example">
              <h3>Example Code</h3>
              <pre>
                <code>{topic.example}</code>
              </pre>
            </section>
          )}
        </section>

        <aside className="topic-sidebar">
          <div className="topic-resource-card">
            <h2>Study Resources 📄</h2>
            <p>Materials shared for this topic.</p>

            {resources.map((resource) => (
              <div className="topic-resource-item" key={resource.name}>
                <div className="resource-file-icon">📕</div>
                <div>
                  <strong>{resource.name}</strong>
                  <span>
                    {resource.type} · {resource.size}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="topic-help-card">
            <span>💡</span>
            <h3>Keep practising!</h3>
            <p>
              Review your notes and practise regularly to strengthen
              your understanding.
            </p>
          </div>
        </aside>
      </div>
    </main>
  )
}

export default TopicPage
