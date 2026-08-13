import { Link, useNavigate } from "react-router-dom";
import GlassCard from "../components/GlassCard.jsx";
import { resetActiveAssessmentSessions } from "../api/auth.js";
import BackArrow from "../components/BackArrow.jsx";

export default function GuestScreen() {
  const navigate = useNavigate();

  function enterGuestMode() {
    const guestUser = {
      fullName: "Guest Explorer",
      email: "",
      phone: "",
      accountType: "Guest",
    };
    resetActiveAssessmentSessions();
    localStorage.setItem("nexora_current_user", JSON.stringify(guestUser));
    navigate("/home");
  }

  return (
    <section className="screen auth-screen">
      <BackArrow />
      <GlassCard className="auth-card guest-card">
        <p className="kicker">Guest mode</p>
        <h1>Explore Nexora</h1>
        <p className="guest-copy">
          Guest access is ready for the next simulation flow. Progress can be connected to an
          account once authentication is fully enabled.
        </p>
        <button className="nexora-button primary guest-action" type="button" onClick={enterGuestMode}>
          Enter Exploration Hub
        </button>
        <Link className="nexora-button ghost guest-action" to="/signup">
          Create Account Instead
        </Link>
      </GlassCard>
    </section>
  );
}
