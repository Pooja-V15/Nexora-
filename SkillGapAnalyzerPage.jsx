import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import BackArrow from "../components/BackArrow.jsx";
import GlassCard from "../components/GlassCard.jsx";
import { careerCatalog } from "../data/careerDatabase.js";
import { analyzeSkillGap } from "../services/skillGapAnalyzer";

const staticRoadmap = [
  ["Beginner", "Learn the fundamentals of your chosen career."],
  ["Practice", "Build consistency through regular exercises."],
  ["Projects", "Create practical portfolio projects."],
  ["Internships", "Gain real-world industry experience."],
  ["Industry Ready", "Prepare for placements and opportunities."],
];

function loadJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") || fallback;
  } catch {
    return fallback;
  }
}

function getCareerMatch(careerTitle) {
  const topMatches = loadJson("nexora-top-career-matches", []);
  const selected = loadJson("nexora-selected-career-explorations", []);
  const match =
    topMatches.find((item) => item.title === careerTitle || item.careerName === careerTitle)?.match ??
    selected.find((item) => item.title === careerTitle || item.careerName === careerTitle)?.match;
  return Number(match || 60);
}

function getSimulationScore(careerTitle) {
  const scores = loadJson("nexora-simulation-scores", []);
  if (Array.isArray(scores)) {
    const score = scores.find((item) => item.career === careerTitle || item.careerName === careerTitle)?.score;
    return Number(score || 60);
  }
  return Number(scores?.[careerTitle] || 60);
}

export default function SkillGapAnalyzerPage() {
  const { flow = "career", careerId = "" } = useParams();
  const career = careerCatalog.find((item) => item.id === decodeURIComponent(careerId)) || careerCatalog[0];
  const careerMatchScore = useMemo(() => getCareerMatch(career.title), [career.title]);
  const simulationScore = useMemo(() => getSimulationScore(career.title), [career.title]);
  const [analysis, setAnalysis] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const lastSuccessfulAnalysis = useRef(null);
  const requestId = useRef(0);

  async function runAnalysis() {
    const currentRequest = requestId.current + 1;
    requestId.current = currentRequest;
    setIsLoading(true);
    if (!lastSuccessfulAnalysis.current) setError("");

    try {
      const result = await analyzeSkillGap(career.title, careerMatchScore, simulationScore);
      lastSuccessfulAnalysis.current = result;
      setAnalysis(result);
      setError("");
    } catch {
      if (lastSuccessfulAnalysis.current) {
        setAnalysis(lastSuccessfulAnalysis.current);
        setError("");
      } else if (requestId.current === currentRequest) {
        setError("Unable to generate personalized skill insights at the moment.");
      }
    } finally {
      if (requestId.current === currentRequest) setIsLoading(false);
    }
  }

  useEffect(() => {
    runAnalysis();
  }, [career.title, careerMatchScore, simulationScore]);

  return (
    <section className="screen skill-gap-screen">
      <BackArrow />
      <GlassCard className="skill-gap-shell">
        <div className="skill-gap-hero">
          <h1>Skill Gap Analyzer</h1>
          <div className="skill-gap-score-row">
            <article>
              <span>Career</span>
              <strong>{career.title}</strong>
            </article>
            <article>
              <span>Career Match</span>
              <strong>{careerMatchScore}%</strong>
            </article>
            <article>
              <span>Simulation Score</span>
              <strong>{simulationScore}%</strong>
            </article>
          </div>
        </div>

        {isLoading && <p className="skill-gap-loading">Nexora AI is analyzing your readiness...</p>}

        {error && !analysis && (
          <div className="skill-gap-error">
            <p>{error}</p>
            <button className="submit-button" type="button" onClick={runAnalysis}>Retry</button>
          </div>
        )}

        {analysis && (
          <section>
            <h2>Skills to Improve</h2>
            <div className="skill-improve-grid">
              {analysis.skillsToImprove.map((item) => (
                <article key={item.skill}>
                  <h2>✓ {item.skill}</h2>
                  <strong>Reason:</strong>
                  <p>{item.reason}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        <section className="skill-roadmap-panel">
          <h2>Your Improvement Roadmap</h2>
          <div className="skill-roadmap-steps">
            {staticRoadmap.map(([stage, action], index) => (
              <article key={stage}>
                <div>
                  <strong>{stage}</strong>
                  <p>{action}</p>
                </div>
                {index < staticRoadmap.length - 1 && <span aria-hidden="true">↓</span>}
              </article>
            ))}
          </div>
        </section>

        <div className="assessment-actions">
          <Link className="nexora-button ghost" to={`/career-insights/${flow}/${encodeURIComponent(career.id)}`}>Back to Career Insights</Link>
          <Link className="nexora-button primary" to="/ask-nexora-ai">Ask Nexora AI</Link>
          <Link className="nexora-button primary" to={`/final-career-report/${flow}/${encodeURIComponent(career.id)}`}>Generate My Future Report</Link>
        </div>
      </GlassCard>
    </section>
  );
}
