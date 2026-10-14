
import { useState } from "react";
import "./Home.css";

function Home() {
  const [showProfile, setShowProfile] = useState(false);
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");

  const handleProfileToggle = async () => {
    if (showProfile) {
      setShowProfile(false);
      return;
    }

    setShowProfile(true);
    setProfileError("");

    if (profile) return;

    setProfileLoading(true);

    try {
      const response = await fetch(
        "http://localhost:8080/api/citizens/me",
        {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json",
          },
          cache: "no-store",
        }
      );

      if (response.status === 401) {
        setProfileError(
          "Your session has expired. Please sign in again."
        );
        return;
      }

      if (response.status === 403) {
        setProfileError(
          "Citizen profile access is not permitted."
        );
        return;
      }

      if (!response.ok) {
        setProfileError(
          `Unable to load your profile (HTTP ${response.status}).`
        );
        return;
      }

      const data = await response.json();

      setProfile({
        name: data.name,
        mobileNumber: data.mobileNumber,
        village: data.village,
        role: data.role || "Citizen",
      });
    } catch (error) {
      console.error("Profile loading error:", error);
      setProfileError(
        "Unable to connect to the server. Please try again."
      );
    } finally {
      setProfileLoading(false);
    }
  };

  
const handleLogout = async (event) => {
  event.preventDefault();

  try {
    const response = await fetch(
      "http://localhost:8080/logout",
      {
        method: "POST",
        credentials: "include",
      }
    );

    if (response.ok) {
      window.location.replace("/user-login");
      return;
    }

    const errorText = await response.text();

    console.error(
      "Logout failed:",
      response.status,
      errorText
    );

    alert(
      `Logout failed (HTTP ${response.status}). Please try again.`
    );
  } catch (error) {
    console.error("Logout error:", error);
    alert("Unable to connect to the server.");
  }
};


  return (
    <div className="home">
      <header className="home-header">
        <a className="brand" href="/home">
          <span className="brand-icon">G</span>
          <span>GramSahayak</span>
        </a>

        <nav className="navbar">
          <div className="nav-links">
            <a className="nav-link active" href="/home">
              Home
            </a>

            <a className="nav-link" href="#services">
              Services
            </a>

            <a className="nav-link" href="/track">
              Track Request
            </a>

            <a className="nav-link" href="#help">
              Help
            </a>

            <div className="gs-citizen-account">
              <button
                type="button"
                className="gs-citizen-profile-trigger"
                onClick={handleProfileToggle}
                aria-expanded={showProfile}
              >
                <span className="gs-citizen-avatar">C</span>
                <span>Profile</span>
                <span aria-hidden="true">▾</span>
              </button>

              {showProfile && (
                <div className="gs-citizen-profile-panel">
                  <h3>Citizen Profile</h3>

                  {profileLoading ? (
                    <p>Loading profile...</p>
                  ) : profileError ? (
                    <p className="gs-citizen-profile-error">
                      {profileError}
                    </p>
                  ) : profile ? (
                    <>
                      <p>
                        <strong>Name:</strong> {profile.name}
                      </p>
                      <p>
                        <strong>Mobile Number:</strong>{" "}
                        {profile.mobileNumber}
                      </p>
                      <p>
                        <strong>Village:</strong> {profile.village}
                      </p>
                      <p>
                        <strong>Role:</strong> {profile.role}
                      </p>
                    </>
                  ) : (
                    <p>Profile details are not available.</p>
                  )}

                  <button
                    type="button"
                    className="gs-citizen-profile-close"
                    onClick={() => setShowProfile(false)}
                  >
                    Close
                  </button>
                </div>
              )}
            </div>

            <a
              className="nav-link"
              href="/user-login"
              onClick={handleLogout}
            >
              Logout
            </a>
          </div>
        </nav>
      </header>

      <main>
        <section className="hero">
          <span className="eyebrow">
            YOUR VILLAGE, BETTER CONNECTED
          </span>

          <h1>
            Village services,
            <br />
            <span>made simpler.</span>
          </h1>

          <p>
            Report local problems, request village services and
            follow your requests—all in one place.
          </p>

          <a className="primary-button" href="#services">
            Explore Services →
          </a>
        </section>

        <section className="services" id="services">
          <div className="section-heading">
            <span>HOW CAN WE HELP?</span>
            <h2>Services for your community</h2>
            <p>Choose a service to get started.</p>
          </div>

          <div className="service-grid">
            <article className="service-card">
              <div className="service-icon">⌂</div>
              <h3>Report a Problem</h3>
              <p>
                Report issues such as water supply, roads,
                drainage or streetlights.
              </p>
              <a href="/report">Report an issue →</a>
            </article>

            <article className="service-card">
              <div className="service-icon">▤</div>
              <h3>Request a Document</h3>
              <p>
                Submit a local document or service request
                and follow its progress.
              </p>
              <a href="/documents">Request a service →</a>
            </article>

            <article className="service-card">
              <div className="service-icon">◷</div>
              <h3>Track a Request</h3>
              <p>
                Check the latest recorded status of your
                complaint or document request.
              </p>
              <a href="/track">Track your request →</a>
            </article>
          </div>
        </section>

        <section className="trust-banner" id="help">
          <div>
            <span className="eyebrow">WE ARE HERE TO HELP</span>
            <h2>Need Help?</h2>
            <p>
              Have questions about complaints or document requests?
              Get in touch with us.
            </p>

            <div className="contact-details">
              <p>
                <strong>Contact Number:</strong> +91 98765 43210
              </p>
              <p>
                <strong>Email:</strong> gramsahayak@gmail.com
              </p>
            </div>
          </div>

          <span className="trust-mark">G</span>
        </section>
      </main>

      <footer className="home-footer">
        <span>GramSahayak</span>
        <span>Connecting people with local services.</span>
      </footer>
    </div>
  );
}

export default Home;
