
import { useNavigate } from "react-router-dom";
import "./AuthChoice.css";

function AuthChoice() {
  const navigate = useNavigate();

  return (
    <div className="auth-choice-page">
      <header className="auth-choice-header">
        <div className="auth-choice-logo">🌱</div>
        <h1>GramSahayak</h1>
        <p>Your village, connected to better services.</p>
      </header>

      <main className="auth-choice-content">
        <h2>Welcome!</h2>
        <p className="auth-choice-subtitle">
          Choose how you want to continue.
        </p>

        <div className="auth-choice-cards">
          <div className="auth-choice-card">
            <div className="auth-choice-icon">👥</div>
            <h3>Citizen</h3>
            <p>
              Sign in or create an account to report problems,
              request documents, and track applications.
            </p>
            <button
              onClick={() => navigate("/user-login")}
              className="auth-choice-button"
            >
              Continue as Citizen
            </button>
          </div>

          <div className="auth-choice-card">
            <div className="auth-choice-icon">🛡️</div>
            <h3>Administrator</h3>
            <p>
              Sign in securely to manage citizen requests
              and complaints.
            </p>
            <button
              onClick={() => navigate("/admin-login")}
              className="auth-choice-button"
            >
              Continue as Admin
            </button>
          </div>
        </div>
      </main>

      <footer className="auth-choice-footer">
        GramSahayak | Serving our communities
      </footer>
    </div>
  );
}

export default AuthChoice;
