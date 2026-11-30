
import { Route, Routes } from "react-router-dom";

import WelcomePage from "../../features/auth/WelcomePage.jsx";
import LoginPage from "../../features/auth/LoginPage.jsx";
import SignupPage from "../../features/auth/SignupPage.jsx";

import DashboardPage from "../../features/dashboard/DashboardPage.jsx";
import LearningHubPage from "../../features/learning-hub/LearningHubPage.jsx";
import SubjectPage from "../../features/subjects/SubjectPage.jsx";
import TopicPage from "../../features/topics/TopicPage.jsx";

import ProtectedRoute from "./ProtectedRoute.jsx";
import ModeratorDashboard from "../../features/moderator/ModeratorDashboard.jsx";

function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<WelcomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      {/* Student-only routes */}
<Route element={<ProtectedRoute allowedRoles={["STUDENT"]} />}>
  <Route path="/dashboard" element={<DashboardPage />} />
  <Route path="/learning-hub" element={<LearningHubPage />} />
  <Route path="/subjects/:subjectCode" element={<SubjectPage />} />
  <Route path="/topics/:topicSlug" element={<TopicPage />} />
</Route>

{/* Moderator-only routes */}
<Route element={<ProtectedRoute allowedRoles={["MODERATOR"]} />}>
  <Route path="/moderator" element={<ModeratorDashboard />} />
</Route>
    </Routes>
  );
}

export default AppRoutes;
