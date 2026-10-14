
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./CitizenAuth.css";

const API = "http://localhost:8080/api";

function CitizenAuth() {
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    mobileNumber: "",
    village: "",
    password: "",
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    if (name === "mobileNumber") {
      setFormData((previous) => ({
        ...previous,
        mobileNumber: value.replace(/\D/g, "").slice(0, 10),
      }));
      return;
    }

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    if (!/^[6-9]\d{9}$/.test(formData.mobileNumber)) {
      setMessage("Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.");
      return;
    }

    if (!isLogin && formData.password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      if (isLogin) {
        const body = new URLSearchParams();
        body.append("username", formData.mobileNumber);
        body.append("password", formData.password);

        const response = await fetch(`${API}/auth/login`, {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          credentials: "include",
          body: body.toString(),
        });

        if (!response.ok) {
          throw new Error("Invalid mobile number or password.");
        }

        navigate("/home");
      } else {
        const response = await fetch(`${API}/citizens/register`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: formData.name.trim(),
            mobileNumber: formData.mobileNumber,
            village: formData.village.trim(),
            password: formData.password,
          }),
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Registration failed.");
        }

        setMessage(result.message || "Account created successfully. Please log in.");
        setIsLogin(true);
        setFormData((previous) => ({
          ...previous,
          name: "",
          village: "",
          password: "",
        }));
      }
    } catch (error) {
      setMessage(error.message || "Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="citizen-auth-page">
      <div className="citizen-auth-card">
        <h1>GramSahayak</h1>
        <p className="auth-subtitle">
          Your village, your services, one platform.
        </p>

        <div className="auth-tabs">
          <button
            type="button"
            className={isLogin ? "active" : ""}
            onClick={() => {
              setIsLogin(true);
              setMessage("");
            }}
          >
            Login
          </button>

          <button
            type="button"
            className={!isLogin ? "active" : ""}
            onClick={() => {
              setIsLogin(false);
              setMessage("");
            }}
          >
            Register
          </button>
        </div>

        <h2>{isLogin ? "Citizen Login" : "Create Citizen Account"}</h2>

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <>
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
              />

              <label htmlFor="village">Village</label>
              <input
                id="village"
                type="text"
                name="village"
                value={formData.village}
                onChange={handleChange}
                placeholder="Enter your village"
                required
              />
            </>
          )}

          <label htmlFor="mobileNumber">Mobile Number</label>
          <input
            id="mobileNumber"
            type="tel"
            name="mobileNumber"
            value={formData.mobileNumber}
            onChange={handleChange}
            placeholder="Enter 10-digit mobile number"
            inputMode="numeric"
            maxLength={10}
            pattern="[6-9][0-9]{9}"
            title="Enter a 10-digit Indian mobile number starting with 6, 7, 8, or 9"
            autoComplete="tel-national"
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder={isLogin ? "Enter your password" : "Minimum 8 characters"}
            autoComplete={isLogin ? "current-password" : "new-password"}
            minLength={isLogin ? undefined : 8}
            required
          />

          {message && (
            <p className="auth-message" role="alert">
              {message}
            </p>
          )}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : isLogin
                ? "Login"
                : "Create Account"}
          </button>
        </form>

        <button
          type="button"
          className="back-button"
          onClick={() => navigate("/")}
        >
          Back to Home
        </button>
      </div>
    </div>
  );
}

export default CitizenAuth;
