import { useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import BackArrow from "../components/BackArrow.jsx";
import { careerCatalog } from "../data/careerDatabase.js";

function loadJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") || fallback;
  } catch {
    return fallback;
  }
}

function readableTrait(trait) {
  return trait.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase());
}

function scoreCareer(career, scores = {}) {
  const entries = Object.entries(career.requirements || {});
  const fit = entries.reduce((total, [trait, required]) => {
    const userScore = Number(scores[trait] || 5.5);
    return total + Math.max(0, 1 - Math.abs(required - userScore) / 10);
  }, 0) / Math.max(1, entries.length);
  return Math.min(99, Math.round(fit * 100));
}

function buildFitProfile(career, futureProfile, match) {
  const scores = futureProfile.assessmentScores || {};
  const matchingTraits = Object.keys(career.requirements || {})
    .sort((a, b) => Number(scores[b] || 0) - Number(scores[a] || 0))
    .slice(0, 6);
  const evidence = matchingTraits.map((trait) => ({
    trait,
    score: Number(scores[trait] || 6.2),
  }));
  const strengths = futureProfile.strengths || matchingTraits.map(readableTrait);

  return {
    explanation: `This recommendation is based on your ${matchingTraits.map(readableTrait).join(", ").toLowerCase()}. Your responses indicate that you are likely to enjoy the kind of challenges, learning patterns, and work environments connected with ${career.title}.`,
    matchingTraits: [...new Set([...matchingTraits.map(readableTrait), ...strengths.slice(0, 3)])].slice(0, 8),
    evidence,
    learningStyleMatch: `This career aligns well with ${futureProfile.learningStyles?.slice(0, 2).join(" and ").toLowerCase() || "practical learning"} preferences.`,
    workStyleMatch: `${career.title} often rewards ${futureProfile.workStyle?.toLowerCase() || "focused work, collaboration, and consistent growth"}.`,
    passionAlignment: `Your interests connect with ${career.category}, especially through ${futureProfile.passionAreas?.toLowerCase() || "curiosity, skill growth, and exploration"}.`,
    growthAreas: chooseGrowthAreas(scores),
    futurePotential: `With continued learning and skill development, you have strong potential to succeed in ${career.title} and explore related opportunities in the future.`,
    match: Math.min(99, match),
  };
}

function chooseGrowthAreas(scores) {
  const options = [
    ["communication", "Communication Skills"],
    ["leadership", "Leadership Confidence"],
    ["teamwork", "Team Coordination"],
    ["careerMotivation", "Time Management"],
    ["businessOrientation", "Business Awareness"],
    ["technologyInterest", "Technical Fluency"],
  ];
  return options
    .sort((a, b) => Number(scores[a[0]] || 5) - Number(scores[b[0]] || 5))
    .slice(0, 4)
    .map(([, label]) => label);
}

export default function CareerFitPage() {
  const { flow = "career", careerId = "" } = useParams();
  const [searchParams] = useSearchParams();
  const parentMode = searchParams.get("mode") === "parent" || flow === "parent";
  const futureProfile = loadJson(`nexora-future-profile-${flow}`, loadJson("nexora-latest-future-profile", {}));
  const career = careerCatalog.find((item) => item.id === decodeURIComponent(careerId)) || careerCatalog[0];
  const match = scoreCareer(career, futureProfile.assessmentScores || {});
  const fit = useMemo(() => buildFitProfile(career, futureProfile, match), [career, futureProfile, match]);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [conversation, setConversation] = useState([]);
  const title = parentMode ? "Why This Career May Suit Your Child" : "Why This Career Fits You";

  function askAssistant() {
    if (!question.trim()) return;
    const answer = `Based on the stored assessment, ${career.title} fits because of ${fit.matchingTraits.slice(0, 3).join(", ").toLowerCase()}. Focus next on ${fit.growthAreas.slice(0, 2).join(" and ").toLowerCase()}.`;
    const next = [...conversation, { question, answer }];
    setConversation(next);
    setQuestion("");
    localStorage.setItem("nexora-parent-assistant-conversations", JSON.stringify(next));
  }

  return (
    <section className="screen career-fit-screen">
      <BackArrow />
      <div className="match-ribbons" aria-hidden="true" />
      <div className="career-fit-shell">
        <div className="career-fit-header">
          <div className="career-icon" aria-hidden="true">{career.title.slice(0, 1)}</div>
          <div>
            <p className="kicker">{career.category}</p>
            <h1>{title}</h1>
            <h2>{career.title}</h2>
          </div>
          <strong>{fit.match}% Match</strong>
        </div>

        <section className="fit-explanation">
          <h3>AI Career Explanation</h3>
          <p>
            {parentMode
              ? fit.explanation.replaceAll("your ", "your child ").replaceAll("You ", "Your child ")
              : fit.explanation}
          </p>
        </section>

        <div className="fit-grid compact-fit-grid">
          <FitBlock title="Areas to Strengthen" items={fit.growthAreas} />
          <FitBlock title="Future Potential" items={[fit.futurePotential]} />
        </div>

        <section className="evidence-panel">
          <h3>Assessment Evidence</h3>
          <EvidencePie evidence={fit.evidence} />
        </section>

        {parentMode && (
          <section className="parent-guidance">
            <h3>How You Can Support Your Child</h3>
            <div className="fit-chip-row">
              {["Encourage project-based learning", "Explore relevant clubs and activities", "Introduce industry exposure", "Support competitions", "Encourage curiosity and experimentation"].map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
            <button className="nexora-button primary" type="button" onClick={() => setAssistantOpen((open) => !open)}>
              Ask AI Assistant
            </button>
            {assistantOpen && (
              <div className="parent-assistant-box">
                <label>
                  <span>Parent AI Assistant</span>
                  <input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="What skills should my child develop?" />
                </label>
                <button type="button" onClick={askAssistant}>Ask</button>
                {conversation.map((item, index) => (
                  <article key={`${item.question}-${index}`}>
                    <strong>{item.question}</strong>
                    <p>{item.answer}</p>
                  </article>
                ))}
                <a className="nexora-button ghost" href="https://gemini.google.com/" target="_blank" rel="noreferrer">
                  Ask Gemini for more guidance
                </a>
              </div>
            )}
          </section>
        )}

        <div className="assessment-actions">
          {parentMode ? (
            <>
              <button className="nexora-button ghost" type="button" onClick={() => setAssistantOpen(true)}>Ask AI Assistant</button>
              <Link className="nexora-button ghost" to="/home">Return to Parent Dashboard</Link>
            </>
          ) : (
            <>
              <Link className="nexora-button primary" to={`/career-roadmap/${flow}/${encodeURIComponent(career.id)}`}>Start Future Simulation</Link>
              <Link className="nexora-button ghost" to={`/career-matches/${flow}`}>Explore Another Career</Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function EvidencePie({ evidence }) {
  const total = evidence.reduce((sum, item) => sum + Number(item.score || 0), 0) || 1;
  let offset = 0;
  const colors = ["#8ff7ff", "#42b9ff", "#7c8cff", "#b7f7ff", "#4ee4c7", "#ffffff"];
  const slices = evidence.map((item, index) => {
    const value = (Number(item.score || 0) / total) * 100;
    const slice = { ...item, value, offset, color: colors[index % colors.length] };
    offset += value;
    return slice;
  });
  const gradient = slices.map((slice) => `${slice.color} ${slice.offset}% ${slice.offset + slice.value}%`).join(", ");

  return (
    <div className="evidence-pie-wrap">
      <div className="evidence-pie" style={{ background: `conic-gradient(${gradient})` }}>
        <span>{Math.round(total / evidence.length * 10)}%</span>
      </div>
      <div className="pie-legend">
        {slices.map((slice) => (
          <article key={slice.trait}>
            <i style={{ background: slice.color }} />
            <strong>{readableTrait(slice.trait)}</strong>
            <span>{slice.value.toFixed(0)}%</span>
          </article>
        ))}
      </div>
    </div>
  );
}

function FitBlock({ title, items }) {
  return (
    <article className="fit-block">
      <strong>{title}</strong>
      <div>
        {items.map((item) => (
          <span key={item}>- {item}</span>
        ))}
      </div>
    </article>
  );
}
