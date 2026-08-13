import TooltipButton from "../components/TooltipButton.jsx";
import BackArrow from "../components/BackArrow.jsx";

export default function WelcomeScreen() {
  return (
    <section className="screen welcome-screen">
      <BackArrow />
      <div className="welcome-content">
        <div className="welcome-copy">
          <p className="kicker">AI-guided career simulation</p>
          <h1>NEXORA</h1>
          <h2>Experience Your Future Before Choosing It</h2>
          <p className="tagline">
            Explore careers, passions, and possibilities through AI-powered simulations.
          </p>
          <div className="action-row" aria-label="Authentication options">
            <TooltipButton
              to="/login"
              tooltip="Already signed up? Log in to continue."
              variant="primary"
            >
              Login
            </TooltipButton>
            <TooltipButton
              to="/signup"
              tooltip="New user? Create an account to begin your journey."
              variant="secondary"
            >
              Sign Up
            </TooltipButton>
            <TooltipButton
              to="/guest"
              tooltip="Guest progress may not be saved."
              variant="ghost"
            >
              Continue as Guest
            </TooltipButton>
          </div>
        </div>
        <div className="illustration-frame" aria-label="Student exploring career paths">
          <img src="/career-crossroads.svg" alt="" />
        </div>
      </div>
    </section>
  );
}
