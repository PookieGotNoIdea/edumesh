import { Route, Routes } from 'react-router-dom'
import DashboardPage from '../../features/dashboard/DashboardPage.jsx'
import LearningHubPage from '../../features/learning-hub/LearningHubPage.jsx'
import SubjectPage from '../../features/subjects/SubjectPage.jsx'

function LoginPage() {
  return (
    <main id="login-page">
      <h1>Login</h1>
      <p>EduMesh student login page.</p>
    </main>
  )
}

function SignupPage() {
  return (
    <main id="signup-page">
      <h1>Create an Account</h1>
      <p>Join the EduMesh learning community.</p>
    </main>
  )
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/learning-hub" element={<LearningHubPage />} />
      <Route path="/subjects/:subjectCode" element={<SubjectPage />} />
    </Routes>
  )
}

export default AppRoutes