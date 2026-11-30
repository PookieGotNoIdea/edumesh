
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext.jsx";

function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth();

  // Wait until the backend session check finishes.
  if (loading) {
    return (
      <div className="route-loading">
        Loading EduMesh...
      </div>
    );
  }

  // Redirect users who are not logged in.
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Restrict access according to the user's database role.
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
