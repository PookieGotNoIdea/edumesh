
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../services/api.js";
import { useAuth } from "../auth/AuthContext.jsx";
import "./ModeratorDashboard.css";

function formatDate(date) {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function StatCard({ title, value, icon, description }) {
  return (
    <article className="mod-stat-card">
      <div className="mod-stat-icon">{icon}</div>
      <div>
        <p>{title}</p>
        <h2>{value ?? 0}</h2>
        <span>{description}</span>
      </div>
    </article>
  );
}

function StatusSummary({ title, data }) {
  return (
    <section className="mod-panel">
      <h3>{title}</h3>

      <div className="mod-status-grid">
        <div>
          <strong>{data?.total ?? 0}</strong>
          <span>Total</span>
        </div>

        <div>
          <strong>{data?.pending ?? 0}</strong>
          <span>Pending</span>
        </div>

        <div>
          <strong>{data?.approved ?? 0}</strong>
          <span>Approved</span>
        </div>

        <div>
          <strong>{data?.rejected ?? 0}</strong>
          <span>Rejected</span>
        </div>
      </div>
    </section>
  );
}

function ModeratorDashboard() {
  const { user, logout } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    try {
      setError("");
      const response = await apiRequest("/dashboard/moderator");
      setDashboard(response.data);
    } catch (err) {
      setError(err.message || "Unable to load moderator dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) {
    return (
      <div className="mod-loading">
        Loading moderator dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <main className="mod-dashboard">
        <div className="mod-error">
          <h2>Unable to load dashboard</h2>
          <p>{error}</p>
          <button onClick={fetchDashboard}>Try again</button>
        </div>
      </main>
    );
  }

  const platform = dashboard?.platformOverview;
  const resources = dashboard?.recentPendingResources ?? [];
  const reviews = dashboard?.recentPendingReviews ?? [];
  const activities = dashboard?.recentActivities ?? [];

  return (
    <main className="mod-dashboard">
      <header className="mod-header">
        <div>
          <span className="mod-eyebrow">EDUMESH ADMINISTRATION</span>
          <h1>Moderator Dashboard</h1>
          <p>Welcome back, {user?.name}!</p>
        </div>

        <div className="mod-header-actions">
          <span className="mod-role">MODERATOR</span>
          <button
            className="mod-logout"
            onClick={logout}
            type="button"
          >
            Logout
          </button>
        </div>
      </header>

      <section className="mod-stats-grid">
        <StatCard
          title="Total Students"
          value={platform?.totalStudents}
          icon="👥"
          description="Registered student accounts"
        />

        <StatCard
          title="Active Subjects"
          value={platform?.totalSubjects}
          icon="📚"
          description="Available learning subjects"
        />

        <StatCard
          title="Active Topics"
          value={platform?.totalTopics}
          icon="📝"
          description="Available learning topics"
        />
      </section>

      <section className="mod-overview-grid">
        <StatusSummary
          title="Resource Overview"
          data={dashboard?.resourceOverview}
        />

        <StatusSummary
          title="Review Overview"
          data={dashboard?.reviewOverview}
        />
      </section>

      <section className="mod-panel mod-queue-panel">
        <div className="mod-section-heading">
          <div>
            <h2>Pending Resources</h2>
            <p>Recently submitted learning resources</p>
          </div>

          <span className="mod-pending-count">
            {resources.length} shown
          </span>
        </div>

        {resources.length === 0 ? (
          <p className="mod-empty">No pending resources.</p>
        ) : (
          <div className="mod-list">
            {resources.map((resource) => (
              <article className="mod-list-item" key={resource.id}>
                <div>
                  <h3>{resource.title}</h3>
                  <p>{resource.description || "No description provided."}</p>
                  <span>
                    Type: {resource.type} · Submitted: {formatDate(resource.createdAt)}
                  </span>
                  <span className="mod-record-id">
                    Resource ID: {resource.id}
                  </span>
                </div>

                <a
                  href={resource.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mod-view-link"
                >
                  View resource ↗
                </a>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="mod-panel mod-queue-panel">
        <div className="mod-section-heading">
          <div>
            <h2>Pending Reviews</h2>
            <p>Recently submitted student reviews</p>
          </div>

          <span className="mod-pending-count">
            {reviews.length} shown
          </span>
        </div>

        {reviews.length === 0 ? (
          <p className="mod-empty">No pending reviews.</p>
        ) : (
          <div className="mod-list">
            {reviews.map((review) => (
              <article className="mod-list-item" key={review.id}>
                <div>
                  <h3>Student rating: {review.rating}/5 ⭐</h3>
                  <p>{review.comment || "No written comment."}</p>
                  <span>
                    Submitted: {formatDate(review.createdAt)}
                  </span>
                  <span className="mod-record-id">
                    Review ID: {review.id}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="mod-panel">
        <div className="mod-section-heading">
          <div>
            <h2>Recent Platform Activity</h2>
            <p>Latest actions recorded on EduMesh</p>
          </div>
        </div>

        {activities.length === 0 ? (
          <p className="mod-empty">No activity recorded yet.</p>
        ) : (
          <div className="mod-activity-list">
            {activities.map((activity) => (
              <article className="mod-activity-item" key={activity.id}>
                <div>
                  <strong>{activity.message}</strong>
                  <p>
                    {activity.actor?.name || "System"} ·{" "}
                    {activity.actor?.role || "SYSTEM"}
                  </p>
                </div>

                <span>{formatDate(activity.createdAt)}</span>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="mod-footer">
        EduMesh · Learn Together. Grow Together. ✦
      </footer>
    </main>
  );
}

export default ModeratorDashboard;
