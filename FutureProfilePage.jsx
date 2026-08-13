import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import BackArrow from "../components/BackArrow.jsx";
import GlassCard from "../components/GlassCard.jsx";

const loadingSteps = [
  "Analyzing Interests...",
  "Understanding Personality...",
  "Identifying Strengths...",
  "Evaluating Learning Style...",
  "Detecting Hidden Talents...",
  "Discovering Passions...",
  "Matching Career Tendencies...",
  "Generating Personalized Insights...",
  "Building Your Future Profile...",
];

const flowLabels = {
  career: "Career Discovery",
  passion: "Passion Discovery",
  confused: "I'm Confused",
};

function loadJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") || fallback;
  } catch {
    return fallback;
  }
}

function titleFromScores(scores) {
  const entries = Object.entries(scores || {}).sort((a, b) => Number(b[1]) - Number(a[1]));
  const top = entries[0]?.[0] || "curiosity";
  const second = entries[1]?.[0] || "growth";

  if (top.includes("creativity") || top.includes("artistic")) return "The Visionary Creator";
  if (top.includes("technology") || second.includes("technology")) return "The Innovative Builder";
  if (top.includes("business") || top.includes("entrepreneurship")) return "The Future Entrepreneur";
  if (top.includes("leadership")) return "The Strategic Leader";
  if (top.includes("analytical") || top.includes("problem")) return "The Analytical Thinker";
  if (top.includes("sports")) return "The Driven Performer";
  if (top.includes("empathy") || top.includes("communication")) return "The Human-Centered Guide";
  return "The Curious Explorer";
}

function readableTrait(trait) {
  return trait.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase());
}

function buildLocalFutureProfile(payload, analysis) {
  const scores = analysis.scores || {};
  const sortedTraits = Object.entries(scores).sort((a, b) => Number(b[1]) - Number(a[1]));
  const strengths = sortedTraits.slice(0, 6).map(([trait]) => readableTrait(trait));
  const hiddenTalents = sortedTraits.slice(6, 9).map(([trait]) => readableTrait(trait));
  const selectedAnswers = payload.questions.flatMap((item) => item.answer || []).filter((item) => item !== "Skipped");
  const careerMatches = [];

  if ((scores.technologyInterest || 0) >= 7) careerMatches.push("AI Engineer", "Data Scientist", "Robotics Engineer");
  if ((scores.businessOrientation || 0) >= 7) careerMatches.push("Entrepreneur", "Product Manager", "Business Analyst");
  if ((scores.artisticInterest || 0) >= 7) careerMatches.push("Graphic Designer", "Content Creator", "Architect");
  if ((scores.sportsOrientation || 0) >= 7) careerMatches.push("Sports Analyst", "Fitness Coach", "Sports Scientist");
  if ((scores.empathy || 0) >= 7) careerMatches.push("Psychologist", "Doctor", "Teacher");
  if (!careerMatches.length) careerMatches.push("AI Engineer", "Data Scientist", "Entrepreneur", "UI/UX Designer");

  return {
    profileTitle: titleFromScores(scores),
    aiSummary:
      analysis.summary ||
      `You show a thoughtful blend of ${strengths.slice(0, 3).join(", ")}. Nexora sees a future profile shaped by motivation, curiosity, and the ability to grow through the right environments.`,
    strengths,
    weaknesses: ["Needs clearer prioritization", "May benefit from structured experimentation"],
    hiddenTalents,
    learningStyles: [
      analysis.learningStyle || "Practical Learner",
      (scores.independence || 0) > (scores.teamwork || 0) ? "Independent Learner" : "Collaborative Learner",
      (scores.problemSolving || 0) > 7 ? "Hands-On Learner" : "Visual Learner",
    ],
    workStyle: analysis.workStyle,
    personalityInsights: [
      analysis.personalityType,
      `Your answers suggest you respond well to ${selectedAnswers.slice(0, 2).join(" and ").toLowerCase() || "meaningful challenges"}.`,
      "You are likely to grow fastest when your path combines interest, feedback, and visible progress.",
    ],
    careerTendencies: analysis.careerTendencies,
    passionAreas: analysis.passionTendencies,
    careerAlignmentPreview: [...new Set(careerMatches)].slice(0, 7),
    growthPotential: "High, especially when learning is tied to real projects and personalized guidance.",
    assessmentScores: scores,
    analysisDate: new Date().toISOString(),
  };
}

export default function FutureProfilePage() {
  const { flow = "career" } = useParams();
  const navigate = useNavigate();
  const payload = useMemo(() => loadJson(`nexora-assessment-payload-${flow}`, null), [flow]);
  const [stepIndex, setStepIndex] = useState(0);
  const [profile, setProfile] = useState(() => loadJson(`nexora-future-profile-${flow}`, null));
  const [isProcessing, setIsProcessing] = useState(!profile);

  useEffect(() => {
    if (profile) return undefined;
    const stepTimer = window.setInterval(() => {
      setStepIndex((current) => Math.min(loadingSteps.length - 1, current + 1));
    }, 520);
    return () => window.clearInterval(stepTimer);
  }, [profile]);

  useEffect(() => {
    if (profile || !payload) return undefined;
    let cancelled = false;

    async function generateProfile() {
      const minimumDelay = new Promise((resolve) => window.setTimeout(resolve, 4200));
      const analysis = buildFallbackAnalysis(payload);
      await minimumDelay;
      if (cancelled) return;
      const futureProfile = buildLocalFutureProfile(payload, analysis);
      localStorage.setItem(`nexora-future-profile-${flow}`, JSON.stringify(futureProfile));
      localStorage.setItem("nexora-latest-future-profile", JSON.stringify(futureProfile));
      saveProfileToHub(flow, payload, futureProfile);
      setProfile(futureProfile);
      setIsProcessing(false);
      setStepIndex(loadingSteps.length - 1);
    }

    generateProfile();
    return () => {
      cancelled = true;
    };
  }, [flow, payload, profile]);

  if (!payload) {
    return (
      <section className="screen future-profile-screen">
        <BackArrow />
        <GlassCard className="future-profile-card">
          <p className="kicker">Assessment needed</p>
          <h1>No assessment data found.</h1>
          <p>Complete Frame 4 first so Nexora can build your Future Profile.</p>
          <Link className="nexora-button primary" to="/home">Return Home</Link>
        </GlassCard>
      </section>
    );
  }

  if (isProcessing || !profile) {
    const progress = Math.round(((stepIndex + 1) / loadingSteps.length) * 100);
    return (
      <section className="screen future-profile-screen">
        <BackArrow />
        <div className="profile-aura" aria-hidden="true" />
        <GlassCard className="future-profile-card processing-card">
          <p className="kicker">{flowLabels[flow]} AI Analysis</p>
          <h1>Creating Your Future Profile...</h1>
          <div className="ai-core" aria-hidden="true">
            <span />
            <i />
          </div>
          <div className="processing-progress">
            <strong>{loadingSteps[stepIndex]}</strong>
            <div className="progress-shell"><span style={{ width: `${progress}%` }} /></div>
          </div>
          <div className="processing-steps">
            {loadingSteps.map((step, index) => (
              <span className={index <= stepIndex ? "active" : ""} key={step}>{step}</span>
            ))}
          </div>
        </GlassCard>
      </section>
    );
  }

  return (
    <section className="screen future-profile-screen">
      <BackArrow />
      <div className="profile-aura" aria-hidden="true" />
      <GlassCard className="future-profile-card reveal-card">
        <p className="kicker">Your AI Future Profile</p>
        <h1>{profile.profileTitle}</h1>
        <p className="future-summary">{profile.aiSummary}</p>

        <div className="future-section-grid">
          <ProfileBlock title="Strength Highlights" items={profile.strengths} />
          <ProfileBlock title="Hidden Talents" items={profile.hiddenTalents} />
        </div>

        <SkillChart scores={profile.assessmentScores} />

        <div className="assessment-actions">
          <Link className="nexora-button primary" to={`/career-matches/${flow}`}>Reveal Career Matches</Link>
          <button className="nexora-button ghost" type="button" onClick={() => navigate(`/assessment/${flow}`)}>Retake Assessment</button>
        </div>
      </GlassCard>
    </section>
  );
}

function SkillChart({ scores }) {
  const data = Object.entries(scores || {})
    .slice(0, 10)
    .map(([trait, score]) => ({ trait: readableTrait(trait), score: Number(score) }));
  const maxBar = 520;

  return (
    <section className="skill-chart-panel" aria-label="Assessment skill ratings chart">
      <h2>Assessment Skill Ratings</h2>
      <div className="skill-chart">
        <div className="chart-y-axis">
          {[10, 8, 6, 4, 2, 0].map((tick) => <span key={tick}>{tick}</span>)}
        </div>
        <div className="chart-bars">
          {data.map((item) => (
            <article key={item.trait}>
              <div className="chart-bar-track">
                <span style={{ height: `${Math.max(8, item.score * 10)}%` }} />
              </div>
              <strong>{item.score.toFixed(1)}</strong>
              <small>{item.trait}</small>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProfileBlock({ title, items }) {
  return (
    <article className="future-block">
      <strong>{title}</strong>
      <div>
        {items.map((item) => (
          <span key={item}>- {item}</span>
        ))}
      </div>
    </article>
  );
}

function buildFallbackAnalysis(payload) {
  const text = payload.questions.flatMap((item) => item.answer || []).join(" ").toLowerCase();
  const scores = {
    analyticalThinking: score(text, ["problem", "research", "accurate", "science", "data"]),
    creativity: score(text, ["creative", "art", "music", "design", "original"]),
    leadership: score(text, ["lead", "guide", "planning", "ownership", "team"]),
    communication: score(text, ["explain", "people", "speaking", "content", "share"]),
    empathy: score(text, ["help", "people", "health", "support", "impact"]),
    technologyInterest: score(text, ["technology", "ai", "coding", "app", "robotics"]),
    businessOrientation: score(text, ["business", "startup", "income", "company", "markets"]),
    artisticInterest: score(text, ["art", "music", "dance", "creator", "visual"]),
    sportsOrientation: score(text, ["sports", "fitness", "movement", "championship", "compete"]),
    problemSolving: score(text, ["solve", "systems", "challenge", "diagnosing", "build"]),
    learningStyle: score(text, ["learn", "practice", "reading", "examples", "feedback"]),
    entrepreneurship: score(text, ["startup", "business", "own", "opportunities", "project"]),
  };
  const strongest = Object.entries(scores).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([trait]) => trait);
  return {
    scores,
    strongest,
    hiddenStrengths: Object.entries(scores).sort((a, b) => b[1] - a[1]).slice(4, 7).map(([trait]) => trait),
    summary: `Nexora detected a strong pattern around ${strongest.map(readableTrait).join(", ")}.`,
    learningStyle: "Practical, adaptive learning with a preference for meaningful examples.",
    workStyle: "Best in environments that combine autonomy, feedback, and visible growth.",
    personalityType: titleFromScores(scores),
    passionTendencies: "Passions emerge where curiosity, skill-building, and identity overlap.",
    careerTendencies: "Early alignment suggests exploring careers that combine the strongest score areas.",
  };
}

function score(text, words) {
  const matches = words.filter((word) => text.includes(word)).length;
  return Math.min(9.7, Number((5.8 + matches * 0.75).toFixed(1)));
}

function saveProfileToHub(flow, payload, futureProfile) {
  const hubData = loadJson("nexora-hub-data", {});
  const explorations = Array.isArray(hubData.explorations) ? hubData.explorations : [];
  const record = {
    id: Date.now(),
    title: `${futureProfile.profileTitle} Profile`,
    type: flowLabels[flow] || "Future Profile",
    date: new Date().toISOString().slice(0, 10),
    status: "Completed",
    selectedMode: flow,
    questionsShown: payload.questions,
    responses: payload.questions,
    aiAnalysis: futureProfile,
    personalityScores: futureProfile.assessmentScores,
    interestScores: futureProfile.assessmentScores,
    completedAt: futureProfile.analysisDate,
  };
  localStorage.setItem("nexora-hub-data", JSON.stringify({ ...hubData, explorations: [record, ...explorations] }));
}
