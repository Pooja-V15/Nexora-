import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import GlassCard from "../components/GlassCard.jsx";
import BackArrow from "../components/BackArrow.jsx";
import { getCurrentUser, login, signup } from "../api/auth.js";

const initialState = {
  fullName: "",
  email: "",
  phone: "",
  identifier: "",
  password: "",
  confirmPassword: "",
};

export default function AuthScreen({ mode }) {
  const isSignup = mode === "signup";
  const navigate = useNavigate();
  const [form, setForm] = useState(initialState);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const title = useMemo(() => (isSignup ? "Begin with Nexora" : "Welcome back"), [isSignup]);

  useEffect(() => {
    if (getCurrentUser()) {
      navigate("/home", { replace: true });
    }
  }, [navigate]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function validate() {
    if (isSignup) {
      if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim() || !form.password || !form.confirmPassword) {
        return "All fields are mandatory.";
      }

      if (form.fullName.trim().length < 2) {
        return "Enter your full name.";
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        return "Enter a valid email address.";
      }

      if (!/^\d{7,15}$/.test(form.phone.trim())) {
        return "Enter a valid phone number using digits only.";
      }

      if (form.password.length < 6) {
        return "Password must contain at least 6 characters.";
      }

      if (form.password !== form.confirmPassword) {
        return "Password and Confirm Password must match.";
      }

      return "";
    }

    if (!form.identifier.trim() || !form.password) {
      return "Enter your email or phone number and password.";
    }

    if (form.password.length < 6) {
      return "Password must contain at least 6 characters.";
    }

    return "";
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationError = validate();

    if (validationError) {
      setStatus({ type: "error", message: validationError });
      return;
    }

    setStatus({ type: "", message: "" });
    setIsSubmitting(true);

    try {
      let result;
      if (isSignup) {
        result = signup({
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          password: form.password,
        });
      } else {
        result = login(form.identifier.trim(), form.password);
      }

      if (!result.ok) {
        setStatus({ type: "error", message: result.message || "Invalid credentials." });
        return;
      }

      setStatus({
        type: "success",
        message: result.message,
      });

      window.setTimeout(() => navigate(isSignup ? "/login" : "/home", { replace: true }), 650);
    } catch {
      setStatus({ type: "error", message: "Something went wrong. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="screen auth-screen">
      <BackArrow />
      <GlassCard className="auth-card">
        <p className="kicker">{isSignup ? "Create your profile" : "Continue your journey"}</p>
        <h1>{title}</h1>
        <form onSubmit={handleSubmit} noValidate>
          {isSignup && (
            <label>
              <span>Full Name</span>
              <input name="fullName" value={form.fullName} onChange={updateField} autoComplete="name" />
            </label>
          )}

          {isSignup ? (
            <>
              <label>
                <span>Email Address</span>
                <input
                  name="email"
                  value={form.email}
                  onChange={updateField}
                  type="email"
                  autoComplete="email"
                />
              </label>
              <label>
                <span>Phone Number</span>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={updateField}
                  inputMode="numeric"
                  autoComplete="tel"
                />
              </label>
            </>
          ) : (
            <label>
              <span>Email or Phone Number</span>
              <input
                name="identifier"
                value={form.identifier}
                onChange={updateField}
                autoComplete="username"
              />
            </label>
          )}

          <label>
            <span>Password</span>
            <input
              name="password"
              value={form.password}
              onChange={updateField}
              type="password"
              autoComplete={isSignup ? "new-password" : "current-password"}
            />
          </label>

          {isSignup && (
            <label>
              <span>Confirm Password</span>
              <input
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={updateField}
                type="password"
                autoComplete="new-password"
              />
            </label>
          )}

          {status.message && <p className={`form-status ${status.type}`}>{status.message}</p>}

          <button className="submit-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Checking..." : isSignup ? "Create Account" : "Login"}
          </button>
        </form>
        <p className="auth-switch">
          {isSignup ? "Already exploring?" : "New to Nexora?"}{" "}
          <Link to={isSignup ? "/login" : "/signup"}>{isSignup ? "Login" : "Sign Up"}</Link>
        </p>
      </GlassCard>
    </section>
  );
}
