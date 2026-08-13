import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser } from "../api/auth.js";
import BackArrow from "../components/BackArrow.jsx";

export default function SplashScreen() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      navigate(getCurrentUser() ? "/home" : "/welcome");
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [navigate]);

  return (
    <section className="screen splash-screen" aria-label="Nexora splash screen">
      <BackArrow />
      <img className="splash-logo" src="/nexora.png" alt="Nexora" />
    </section>
  );
}
