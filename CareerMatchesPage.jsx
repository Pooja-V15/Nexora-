import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import BackArrow from "../components/BackArrow.jsx";
import GlassCard from "../components/GlassCard.jsx";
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

function scoreCareer(career, scores = {}, profile = {}) {
  const requirements = career.requirements || {};
  const entries = Object.entries(requirements);
  const fit = entries.reduce((total, [trait, required], index) => {
      const userScore = Number(scores[trait] || 5.5);
      const traitWeight = 1 + (entries.length - index) * 0.08;
      const requirementFit = Math.min(1.08, userScore / Math.max(1, required));
      return total + requirementFit * traitWeight;
    }, 0) / Math.max(1, entries.reduce((total, _entry, index) => total + 1 + (entries.length - index) * 0.08, 0));
  const categoryStrength = entries.reduce((total, [trait]) => total + Number(scores[trait] || 5.5), 0) / Math.max(1, entries.length * 10);
  const interestBonus = (profile.careerAlignmentPreview || []).some((item) =>
    career.title.toLowerCase().includes(item.toLowerCase()) || item.toLowerCase().includes(career.title.toLowerCase())
  )
    ? 4
    : 0;
  return Math.min(99, Math.max(48, Math.round(42 + fit * 34 + categoryStrength * 20 + interestBonus)));
}

function explainMatch(career, scores = {}) {
  const strongest = Object.keys(career.requirements || {})
    .sort((a, b) => Number(scores[b] || 0) - Number(scores[a] || 0))
    .slice(0, 3)
    .map(readableTrait);
  return `Your ${strongest.join(", ").toLowerCase()} align well with this profession's ${career.category.toLowerCase()} profile.`;
}

function buildMatches(profile) {
  const scores = profile?.assessmentScores || {};
  const unique = new Map();
  careerCatalog
    .map((career) => ({
      ...career,
      title: displayCareerName(career.title),
      match: scoreCareer(career, scores, profile),
      reason: explainMatch(career, scores),
    }))
    .sort((a, b) => b.match - a.match || a.title.localeCompare(b.title))
    .forEach((career) => {
      const key = canonicalCareerName(career.title);
      if (!unique.has(key)) unique.set(key, career);
    });
  return [...unique.values()].sort((a, b) => b.match - a.match || a.title.localeCompare(b.title));
}

function canonicalCareerName(title) {
  return title.replace(/^(Junior|Senior|Lead|Future|Strategic)\s+/i, "").toLowerCase();
}

function displayCareerName(title) {
  return title.replace(/^(Junior|Senior|Lead|Future|Strategic)\s+/i, "");
}

export default function CareerMatchesPage() {
  const { flow = "career" } = useParams();
  const navigate = useNavigate();
  const futureProfile = loadJson(`nexora-future-profile-${flow}`, loadJson("nexora-latest-future-profile", null));
  const matches = useMemo(() => buildMatches(futureProfile || {}), [futureProfile]);
  const [query, setQuery] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [toast, setToast] = useState("");
  const topMatches = useMemo(
    () => matches.slice(0, 5),
    [matches]
  );

  useEffect(() => {
    if (futureProfile) {
      localStorage.setItem("nexora-top-career-matches", JSON.stringify(topMatches));
    }
  }, [futureProfile, topMatches]);

  function notify(message) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  }

  function searchCareer(event) {
    event.preventDefault();
    const normalized = query.trim().toLowerCase();
    if (!normalized) return;
    const found = matches.find((career) => career.title.toLowerCase() === normalized)
      || matches.find((career) => career.title.toLowerCase().includes(normalized));
    const searched = loadJson("nexora-career-searches", []);
    localStorage.setItem("nexora-career-searches", JSON.stringify([{ query, date: new Date().toISOString() }, ...searched]));
    if (!found) {
      setSearchResult(null);
      setNotFound(true);
      return;
    }
    setSearchResult(found);
    setNotFound(false);
  }

  function exploreCareer(career) {
    const selected = loadJson("nexora-selected-career-explorations", []);
    const record = {
      id: Date.now(),
      careerName: career.title,
      match: career.match,
      category: career.category,
      selectedAt: new Date().toISOString(),
    };
    localStorage.setItem("nexora-selected-career-explorations", JSON.stringify([record, ...selected]));
    localStorage.setItem("nexora-top-career-matches", JSON.stringify(topMatches));
    notify(`${career.title} saved for exploration.`);
    window.setTimeout(() => navigate(`/career-fit/${flow}/${encodeURIComponent(career.id)}`), 180);
  }

  if (!futureProfile) {
    return (
      <section className="screen career-matches-screen">
        <BackArrow />
        <GlassCard className="career-matches-shell">
          <p className="kicker">Future Profile needed</p>
          <h1>Your Future Matches</h1>
          <p>Complete Frame 5 first so Nexora can generate personalized career matches.</p>
          <Link className="nexora-button primary" to="/home">Return Home</Link>
        </GlassCard>
      </section>
    );
  }

  return (
    <section className="screen career-matches-screen">
      <BackArrow />
      <div className="match-ribbons" aria-hidden="true" />
      <GlassCard className="career-matches-shell">
        <div className="matches-hero">
          <p className="kicker">{futureProfile.profileTitle}</p>
          <h1>Your Future Matches</h1>
          <p>Based on your assessment, strengths, interests, personality, and learning style.</p>
        </div>

        <div className="top-match-list">
          {topMatches.map((career, index) => (
            <CareerCard key={`${career.id}-${index}`} career={career} rank={index + 1} onExplore={exploreCareer} />
          ))}
        </div>

        <section className="career-search-panel">
          <h2>Search Any Career</h2>
          <form onSubmit={searchCareer}>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search from 500+ careers..."
              aria-label="Search from 500 plus careers"
            />
            <button className="submit-button" type="submit">Search</button>
          </form>
          {searchResult && (
            <article className="search-result-card">
              <div>
                <strong>{searchResult.title}</strong>
                <span>Match: {searchResult.match}%</span>
              </div>
              <p>{searchResult.reason}</p>
              <button className="nexora-button primary" type="button" onClick={() => exploreCareer(searchResult)}>
                Explore This Future
              </button>
            </article>
          )}
          {notFound && (
            <article className="search-result-card invalid">
              <strong>Career Not Found</strong>
              <p>Try searching another career.</p>
            </article>
          )}
        </section>

        <div className="assessment-actions">
          <Link className="nexora-button ghost" to="/home">Back to Hub</Link>
          <Link className="nexora-button primary" to={`/future-profile/${flow}`}>View Future Profile</Link>
        </div>
      </GlassCard>
      {toast && <div className="toast-status">{toast}</div>}
    </section>
  );
}

function CareerCard({ career, rank, onExplore }) {
  return (
    <article className="career-match-card" style={{ "--delay": `${rank * 80}ms` }}>
      <div className="match-rank">{rank}</div>
      <div className="match-main">
        <div>
          <h2>{career.title}</h2>
          <p>{career.description}</p>
        </div>
        <strong>{career.match}%</strong>
      </div>
      <div className="match-indicator" aria-label={`${career.match}% match`}>
        <span style={{ width: `${career.match}%` }} />
      </div>
      <button className="nexora-button primary" type="button" onClick={() => onExplore(career)}>
        Explore This Future
      </button>
    </article>
  );
}
