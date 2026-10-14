
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import AuthChoice from "./pages/AuthChoice";
import Home from "./pages/Home";
import RequestDocument from "./pages/RequestDocument";
import ReportProblem from "./pages/ReportProblem";
import TrackRequest from "./pages/TrackRequest";
import AdminDashboard from "./pages/AdminDashboard";
import AdminLogin from "./pages/AdminLogin";
import CitizenAuth from "./pages/CitizenAuth";

// Protect the admin dashboard
function ProtectedAdminRoute({ children }) {
  const [authorized, setAuthorized] = useState(null);

  useEffect(() => {
    let active = true;

    fetch("http://localhost:8080/api/document-requests", {
      method: "GET",
      credentials: "include",
    })
      .then((response) => {
        if (active) {
          setAuthorized(response.ok);
        }
      })
      .catch(() => {
        if (active) {
          setAuthorized(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  if (authorized === null) {
    return <p>Checking admin access...</p>;
  }

  if (!authorized) {
    return <Navigate to="/admin-login" replace />;
  }

  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Initial entry page */}
        <Route path="/" element={<AuthChoice />} />

        {/* Citizen pages */}
        <Route path="/home" element={<Home />} />
        <Route path="/report" element={<ReportProblem />} />
        <Route path="/documents" element={<RequestDocument />} />
        <Route path="/track" element={<TrackRequest />} />

        {/* Citizen login and registration */}
        <Route path="/user-login" element={<CitizenAuth />} />

        {/* Admin login */}
        <Route path="/admin-login" element={<AdminLogin />} />

        {/* Protected admin dashboard */}
        <Route
          path="/admin"
          element={
            <ProtectedAdminRoute>
              <AdminDashboard />
            </ProtectedAdminRoute>
          }
        />

        {/* Redirect unknown routes */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
