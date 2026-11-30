
import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes.jsx";
import { AuthProvider } from "../../features/auth/AuthContext.jsx";

function AppRouter() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default AppRouter;
