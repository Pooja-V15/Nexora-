import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import BackArrow from "../components/BackArrow.jsx";
import { careerCatalog } from "../data/careerDatabase.js";

function loadJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") || fallback;
  } catch {
    return fallback;
  }
}

function careerFamily(career) {
  const category = career.category;
  if (["Medicine", "Healthcare"].includes(category)) return "healthcare";
  if (["Design", "Arts", "Music", "Dance", "Media", "Content Creation"].includes(category)) return "creative";
  if (["Business", "Finance", "Marketing", "Entrepreneurship"].includes(category)) return "business";
  if (["Sports"].includes(category)) return "sports";
  if (["Education", "Research", "Government"].includes(category)) return "research";
  return "technology";
}

const salaryByFamily = {
  technology: [
    { level: "Entry Level", range: "Rs 4-8 LPA", height: 48 },
    { level: "Mid Level", range: "Rs 10-18 LPA", height: 70 },
    { level: "Senior Level", range: "Rs 25-45 LPA", height: 92 },
  ],
  healthcare: [
    { level: "Entry Level", range: "Rs 5-10 LPA", height: 48 },
    { level: "Mid Level", range: "Rs 12-28 LPA", height: 72 },
    { level: "Senior Level", range: "Rs 30-70 LPA", height: 94 },
  ],
  creative: [
    { level: "Entry Level", range: "Rs 3-7 LPA", height: 44 },
    { level: "Mid Level", range: "Rs 8-18 LPA", height: 68 },
    { level: "Senior Level", range: "Rs 20-50 LPA", height: 90 },
  ],
  business: [
    { level: "Entry Level", range: "Rs 4-9 LPA", height: 48 },
    { level: "Mid Level", range: "Rs 12-25 LPA", height: 74 },
    { level: "Senior Level", range: "Rs 30-80 LPA", height: 96 },
  ],
  sports: [
    { level: "Entry Level", range: "Rs 2-6 LPA", height: 42 },
    { level: "Mid Level", range: "Rs 7-18 LPA", height: 68 },
    { level: "Senior Level", range: "Rs 20-60 LPA", height: 92 },
  ],
  research: [
    { level: "Entry Level", range: "Rs 4-8 LPA", height: 46 },
    { level: "Mid Level", range: "Rs 9-18 LPA", height: 68 },
    { level: "Senior Level", range: "Rs 20-45 LPA", height: 90 },
  ],
};

const careerCountryMap = {
  "software engineer": [
    ["USA", "Very High", "Strong software ecosystem, global product companies, and advanced tech roles."],
    ["Canada", "High", "Growing immigration-friendly technology market with strong startup demand."],
    ["Germany", "High", "Excellent engineering culture and demand for enterprise software talent."],
    ["Ireland", "High", "European headquarters for many major technology companies."],
    ["Singapore", "High", "Major Asian tech hub for finance, cloud, and product engineering."],
  ],
  "robotics engineer": [
    ["Japan", "Very High", "Global leader in robotics innovation, automation, and humanoid systems."],
    ["Germany", "Very High", "Strong industrial automation and advanced manufacturing ecosystem."],
    ["South Korea", "High", "High investment in smart factories, electronics, and robotics research."],
    ["Switzerland", "High", "Precision engineering and robotics research opportunities are strong."],
    ["USA", "High", "Advanced robotics, aerospace, defense, and AI research market."],
  ],
  "data scientist": [
    ["USA", "Very High", "Largest market for AI, analytics, and data-driven product companies."],
    ["UK", "High", "Strong finance, healthcare, and public data science opportunities."],
    ["Canada", "High", "Growing AI research and analytics hiring ecosystem."],
    ["Netherlands", "High", "Demand for analytics in logistics, sustainability, and digital business."],
    ["Australia", "Medium", "Expanding data roles across banking, health, and government."],
  ],
  doctor: [
    ["UK", "Very High", "Structured medical pathways and consistent demand across NHS roles."],
    ["Australia", "High", "Strong healthcare demand and clear registration pathways."],
    ["USA", "High", "High earning potential with competitive licensing requirements."],
    ["Germany", "High", "Strong public healthcare system with demand for trained doctors."],
    ["UAE", "Medium", "Growing private healthcare sector and specialist demand."],
  ],
  entrepreneur: [
    ["USA", "Very High", "Deep venture capital network and strong startup support ecosystem."],
    ["Singapore", "High", "Business-friendly regulations and access to Asian markets."],
    ["UAE", "High", "Fast-growing startup hubs with tax and infrastructure advantages."],
    ["UK", "High", "Strong fintech, creative, and global business networks."],
    ["Canada", "Medium", "Supportive startup visa pathways and innovation programs."],
  ],
  architect: [
    ["UAE", "Very High", "Large-scale real estate, luxury, and urban development projects."],
    ["Australia", "High", "Demand in sustainable housing, urban planning, and infrastructure."],
    ["Singapore", "High", "Dense urban design and sustainable architecture opportunities."],
    ["Germany", "Medium", "Strong engineering standards and green building emphasis."],
    ["Canada", "Medium", "Growing city planning and residential development market."],
  ],
  teacher: [
    ["UAE", "High", "Strong international school demand and competitive packages."],
    ["UK", "High", "Established education system with specialist teacher demand."],
    ["Australia", "High", "Teacher shortages in regional and specialist areas."],
    ["New Zealand", "Medium", "Student-centered education and international teaching pathways."],
    ["Singapore", "Medium", "High-quality education sector and strong professional standards."],
  ],
  designer: [
    ["Italy", "Very High", "Global center for fashion, product, interior, and luxury design."],
    ["France", "High", "Strong fashion, visual culture, and creative industry opportunities."],
    ["UK", "High", "Mature design, branding, media, and digital product market."],
    ["Japan", "High", "Distinct design culture with technology and product innovation."],
    ["USA", "High", "Large UX, product, entertainment, and brand design ecosystem."],
  ],
};

const countryByFamily = {
  technology: careerCountryMap["software engineer"],
  healthcare: careerCountryMap.doctor,
  creative: careerCountryMap.designer,
  business: careerCountryMap.entrepreneur,
  sports: [
    ["USA", "High", "Strong sports science, analytics, college sports, and professional leagues."],
    ["Australia", "High", "Advanced sports science, coaching, and athlete development systems."],
    ["UK", "Medium", "Rich sports culture and opportunities in coaching and performance analysis."],
    ["Germany", "Medium", "Strong football, fitness, and sports technology ecosystem."],
    ["UAE", "Medium", "Growing sports events, academies, and performance infrastructure."],
  ],
  research: [
    ["USA", "Very High", "Large research funding ecosystem and world-leading universities."],
    ["Germany", "High", "Strong public research institutes and technical universities."],
    ["UK", "High", "Strong academic research and policy-focused career pathways."],
    ["Netherlands", "Medium", "International research culture and innovation-friendly universities."],
    ["Singapore", "Medium", "Focused investment in science, education, and innovation."],
  ],
};

function normalizeCareerTitle(title = "") {
  return title.replace(/^(Junior|Senior|Lead|Future|Strategic)\s+/i, "").toLowerCase();
}

function getCountryRecommendations(career, family) {
  const normalized = normalizeCareerTitle(career.title);
  if (normalized.includes("robotics")) return careerCountryMap["robotics engineer"];
  if (normalized.includes("data scientist") || normalized.includes("data analyst")) return careerCountryMap["data scientist"];
  if (normalized.includes("software") || normalized.includes("frontend") || normalized.includes("backend") || normalized.includes("developer")) return careerCountryMap["software engineer"];
  if (normalized.includes("doctor") || normalized.includes("surgeon") || normalized.includes("medical")) return careerCountryMap.doctor;
  if (normalized.includes("entrepreneur") || normalized.includes("founder") || normalized.includes("business")) return careerCountryMap.entrepreneur;
  if (normalized.includes("architect")) return careerCountryMap.architect;
  if (normalized.includes("teacher") || normalized.includes("professor") || normalized.includes("educator")) return careerCountryMap.teacher;
  if (normalized.includes("designer") || normalized.includes("artist") || normalized.includes("fashion")) return careerCountryMap.designer;
  return countryByFamily[family] || countryByFamily.technology;
}

function buildInsights(career, futureProfile) {
  const family = careerFamily(career);
  const templates = {
    technology: {
      tagline: "Building the digital systems that shape tomorrow.",
      about: `${career.title} turns ideas into usable digital products, systems, or tools. It rewards curiosity, logic, collaboration, and continuous learning.`,
      activities: ["Build Applications", "Solve Problems", "Collaborate with Teams", "Deliver Solutions"],
      technical: ["Programming", "Systems Thinking", "Debugging", "Cloud Tools", "Data Basics"],
      soft: ["Communication", "Patience", "Teamwork", "Adaptability"],
      aiBefore: "Manual coding, testing, and research took more time.",
      aiAfter: "AI accelerates prototyping, debugging, documentation, and learning.",
    },
    healthcare: {
      tagline: "Using knowledge and empathy to improve lives.",
      about: `${career.title} combines scientific understanding with human care. It suits people who value responsibility, observation, discipline, and meaningful service.`,
      activities: ["Diagnose Needs", "Support People", "Study Science", "Coordinate Care"],
      technical: ["Biology", "Clinical Reasoning", "Ethics", "Documentation", "Research"],
      soft: ["Empathy", "Calmness", "Communication", "Discipline"],
      aiBefore: "Professionals relied heavily on manual records and individual pattern recognition.",
      aiAfter: "AI supports diagnosis, imaging, research, planning, and faster access to knowledge.",
    },
    creative: {
      tagline: "Turning imagination into experiences people remember.",
      about: `${career.title} blends originality, craft, audience understanding, and consistency. It suits people who enjoy expression, iteration, and visible creative output.`,
      activities: ["Create Concepts", "Practice Craft", "Present Work", "Build Audience"],
      technical: ["Creative Tools", "Portfolio", "Composition", "Editing", "Storytelling"],
      soft: ["Originality", "Feedback", "Persistence", "Confidence"],
      aiBefore: "Creative work depended on slow manual drafts and limited references.",
      aiAfter: "AI expands ideation, editing, mockups, personalization, and creative experimentation.",
    },
    business: {
      tagline: "Solving market problems through strategy, people, and growth.",
      about: `${career.title} connects opportunities with execution. It rewards communication, decision-making, analysis, and the ability to understand people and markets.`,
      activities: ["Analyze Markets", "Plan Strategy", "Pitch Ideas", "Measure Growth"],
      technical: ["Finance Basics", "Analytics", "Market Research", "Presentations", "Operations"],
      soft: ["Leadership", "Negotiation", "Clarity", "Resilience"],
      aiBefore: "Research, reporting, and planning required more manual effort.",
      aiAfter: "AI improves market research, forecasting, customer insights, and decision support.",
    },
    sports: {
      tagline: "Transforming discipline and performance into long-term impact.",
      about: `${career.title} depends on practice, body awareness, strategy, and resilience. It suits energetic learners who respond well to goals, feedback, and measurable progress.`,
      activities: ["Train Consistently", "Track Performance", "Compete", "Recover Smartly"],
      technical: ["Fitness Science", "Technique", "Nutrition", "Analytics", "Recovery"],
      soft: ["Discipline", "Focus", "Teamwork", "Confidence"],
      aiBefore: "Training decisions relied mostly on coaches and simple observation.",
      aiAfter: "AI enables performance tracking, injury insights, personalized drills, and opponent analysis.",
    },
    research: {
      tagline: "Asking better questions to create knowledge and impact.",
      about: `${career.title} is about curiosity, evidence, communication, and patience. It suits people who enjoy depth, discovery, and structured thinking.`,
      activities: ["Ask Questions", "Study Evidence", "Run Projects", "Share Findings"],
      technical: ["Research Methods", "Data", "Writing", "Critical Thinking", "Presentation"],
      soft: ["Curiosity", "Patience", "Precision", "Independence"],
      aiBefore: "Literature review, analysis, and writing took longer.",
      aiAfter: "AI helps summarize research, explore data, draft ideas, and discover patterns.",
    },
  };
  const base = templates[family];
  const match = Number(loadJson("nexora-top-career-matches", []).find((item) => item.title === career.title)?.match || 92);
  return {
    career: career.title,
    category: career.category,
    match: Math.min(99, match),
    tagline: base.tagline,
    about: base.about,
    activities: base.activities,
    technicalSkills: base.technical,
    softSkills: base.soft,
    environments: ["Office Environment", "Remote Work", "Team Collaboration", "Global Teams"],
    challenges: ["Deadlines", "Continuous Learning", "Complex Problem Solving", "Work-Life Balance"],
    salary: salaryByFamily[family],
    demand: Math.min(98, Math.round(78 + match / 5)),
    aiBefore: base.aiBefore,
    aiAfter: base.aiAfter,
    countries: getCountryRecommendations(career, family).map(([country, priority, reason], index) => ({
      country,
      priority,
      reason,
      rank: index + 1,
    })),
    profileHint: futureProfile?.profileTitle || "Nexora Future Profile",
    generatedAt: new Date().toISOString(),
  };
}

export default function CareerInsightsPage() {
  const { flow = "career", careerId = "" } = useParams();
  const career = careerCatalog.find((item) => item.id === decodeURIComponent(careerId)) || careerCatalog[0];
  const futureProfile = loadJson(`nexora-future-profile-${flow}`, loadJson("nexora-latest-future-profile", null));
  const cacheKey = `nexora-career-insights-${career.id}`;
  const [insights, setInsights] = useState(() => loadJson(cacheKey, null));
  const [unavailable, setUnavailable] = useState(false);
  const resourceQuery = encodeURIComponent(`${career.title} career insights industry trends learning resources`);

  useEffect(() => {
    if (insights) return;
    const timer = window.setTimeout(() => {
      const generated = buildInsights(career, futureProfile);
      localStorage.setItem(cacheKey, JSON.stringify(generated));
      setInsights(generated);
    }, 700);
    return () => window.clearTimeout(timer);
  }, [cacheKey, career, futureProfile, insights]);

  if (!insights) {
    return (
      <section className="insights-page">
        <BackArrow />
        <div className="insights-loading">
          <span />
          <p>Generating AI career insights...</p>
        </div>
      </section>
    );
  }

  if (unavailable) {
    return (
      <section className="insights-page">
        <BackArrow />
        <div className="insights-hero">
          <p className="kicker">Gemini fallback</p>
          <h1>Career insights are temporarily unavailable.</h1>
          <a className="insights-button" href={`https://gemini.google.com/?q=${resourceQuery}`} target="_blank" rel="noreferrer">Explore on Gemini</a>
        </div>
      </section>
    );
  }

  return (
    <section className="insights-page">
      <BackArrow />
      <header className="insights-hero">
        <div className="career-image-mark" aria-hidden="true">{insights.career.slice(0, 1)}</div>
        <p className="kicker">{insights.category} | {insights.profileHint}</p>
        <h1>{insights.career} <span>{insights.match}% Match</span></h1>
        <p>{insights.tagline}</p>
      </header>

      <section className="magazine-grid">
        <article className="insight-feature about-career">
          <div className="career-illustration" aria-hidden="true" />
          <div>
            <h2>About This Career</h2>
            <p>{insights.about}</p>
          </div>
        </article>

        <InsightCluster title="What Professionals Actually Do" items={insights.activities} />
        <SkillRadar technical={insights.technicalSkills} soft={insights.softSkills} />
        <InsightCluster title="Work Environment" items={insights.environments} />
        <InsightCluster title="Career Challenges" items={insights.challenges} badge />

        <article className="salary-panel">
          <h2>Salary Insights</h2>
          <div>
            {insights.salary.map((item) => (
              <span key={item.level} style={{ "--height": `${item.height}%` }}>
                <strong>{item.level}</strong>
                <b>{item.range}</b>
              </span>
            ))}
          </div>
          <p>Average India salary ranges shown in LPA (Lakhs Per Annum). Salaries vary by city, employer, portfolio, and specialization.</p>
        </article>

        <article className="demand-panel">
          <h2>Future Demand</h2>
          <div className="demand-meter"><span style={{ width: `${insights.demand}%` }} /></div>
          <strong>{insights.demand}% demand signal</strong>
          <p>Demand is influenced by technology, industry growth, specialization, and global hiring patterns.</p>
        </article>

        <article className="ai-change-panel">
          <h2>How AI Is Changing This Profession</h2>
          <div>
            <section><strong>Before AI</strong><p>{insights.aiBefore}</p></section>
            <section><strong>With AI</strong><p>{insights.aiAfter}</p></section>
          </div>
        </article>

        <article className="country-panel">
          <h2>Opportunities Abroad</h2>
          <div>
            {insights.countries.map((country) => (
              <span key={country.country}>
                <i>#{country.rank}</i>
                <strong>{country.country}</strong>
                <small>Priority: {country.priority}</small>
                <em>{country.reason}</em>
              </span>
            ))}
          </div>
        </article>

        <article className="resource-panel-flat">
          <h2>Explore More</h2>
          <div>
            <a href={`https://www.google.com/search?q=${encodeURIComponent(`${career.title} learn more`)}`} target="_blank" rel="noreferrer">Learn More</a>
            <a href={`https://www.google.com/search?q=${encodeURIComponent(`${career.title} industry trends`)}`} target="_blank" rel="noreferrer">Industry Trends</a>
            <a href={`https://www.google.com/search?q=${encodeURIComponent(`${career.title} professional communities`)}`} target="_blank" rel="noreferrer">Professional Communities</a>
            <a href={`https://www.google.com/search?q=${encodeURIComponent(`${career.title} career articles`)}`} target="_blank" rel="noreferrer">Career Articles</a>
          </div>
        </article>
      </section>

      <footer className="insights-actions">
        <Link to={`/career-matches/${flow}`}>Explore Another Career</Link>
        <Link to={`/career-roadmap/${flow}/${encodeURIComponent(career.id)}`}>Return to Roadmap</Link>
        <Link className="primary" to="/ask-nexora-ai">Ask Nexora AI</Link>
      </footer>
      <footer className="insights-actions insights-actions-secondary">
        <Link className="primary" to={`/skill-gap-analyzer/${flow}/${encodeURIComponent(career.id)}`}>Skill Gap Analyzer</Link>
        <Link className="primary" to={`/final-career-report/${flow}/${encodeURIComponent(career.id)}`}>Generate My Future Report</Link>
      </footer>
    </section>
  );
}

function InsightCluster({ title, items, badge = false }) {
  return (
    <article className={badge ? "insight-cluster challenge-cluster" : "insight-cluster"}>
      <h2>{title}</h2>
      <div>
        {items.map((item, index) => (
          <span key={item}><i>{["✦", "◎", "▣", "◇"][index % 4]}</i>{item}</span>
        ))}
      </div>
    </article>
  );
}

function SkillRadar({ technical, soft }) {
  return (
    <article className="skill-radar-panel">
      <h2>Required Skills</h2>
      <div className="radar-visual" aria-hidden="true"><span /></div>
      <section>
        <strong>Technical Skills</strong>
        <div>{technical.map((skill) => <span key={skill}>{skill}</span>)}</div>
      </section>
      <section>
        <strong>Soft Skills</strong>
        <div>{soft.map((skill) => <span key={skill}>{skill}</span>)}</div>
      </section>
    </article>
  );
}
