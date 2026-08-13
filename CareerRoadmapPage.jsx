import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import BackArrow from "../components/BackArrow.jsx";
import { careerCatalog } from "../data/careerDatabase.js";
import { getUserStorageKey } from "../utils/userStorage.js";

function loadJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") || fallback;
  } catch {
    return fallback;
  }
}

function careerFamily(career) {
  const category = career.category;
  if (["Medicine", "Healthcare"].includes(category)) return "medical";
  if (["Design", "Arts", "Music", "Dance", "Media", "Content Creation"].includes(category)) return "creative";
  if (["Business", "Finance", "Marketing", "Entrepreneurship"].includes(category)) return "business";
  if (["Sports"].includes(category)) return "sports";
  if (["Education", "Research", "Government"].includes(category)) return "research";
  return "technology";
}

function checkpoint(title, detail, guidance, icon) {
  return { title, detail, guidance, icon };
}

function generateRoadmaps(career, profile) {
  const family = careerFamily(career);
  const currentStage = profile.educationLevel || "Class 10";
  const careerPaths = {
    technology: [
      checkpoint(currentStage, "Your current launch point.", "Keep strengthening maths, logic, communication, and project curiosity.", "01"),
      checkpoint("PUC Science / CS Track", "Choose subjects that support technical foundations.", "Build comfort with maths, physics, and computing.", "02"),
      checkpoint("Entrance / Portfolio", "Prepare for entrance exams or project-based admission routes.", "Create small projects that prove curiosity.", "03"),
      checkpoint("Relevant Degree", `Study a path aligned with ${career.title}.`, "Explore CSE, AI, data, electronics, design-tech, or related programs.", "04"),
      checkpoint("Internship / Projects", "Turn learning into real-world evidence.", "Build GitHub projects, hackathon entries, and internship experience.", "05"),
      checkpoint(`Junior ${career.title}`, "Start in an entry-level role.", "Learn from mentors, document work, and improve problem-solving speed.", "06"),
      checkpoint(`Senior ${career.title}`, "Grow into complex ownership.", "Lead modules, mentor juniors, and specialize.", "07"),
      checkpoint("Lead / Specialist", "Shape products, systems, or research direction.", "Develop architecture, leadership, and strategic thinking.", "08"),
    ],
    medical: [
      checkpoint(currentStage, "Your current launch point.", "Build discipline in biology, chemistry, and patient-centered curiosity.", "01"),
      checkpoint("PUC Science Biology", "Choose a biology-focused science path.", "Strengthen biology, chemistry, physics, and study routines.", "02"),
      checkpoint("Entrance Exams", "Prepare for medical or healthcare entrance routes.", "Practice consistently and review concepts deeply.", "03"),
      checkpoint("Professional Degree", `Study the degree path for ${career.title}.`, "Explore MBBS, allied health, psychology, pharmacy, or healthcare programs.", "04"),
      checkpoint("Clinical Exposure", "Observe real healthcare environments.", "Volunteer, shadow professionals, and learn empathy in action.", "05"),
      checkpoint("Internship / Residency", "Apply learning under supervision.", "Build diagnostic thinking, communication, and resilience.", "06"),
      checkpoint("Specialization", "Focus on a domain that fits your strengths.", "Choose based on interest, aptitude, and lifestyle fit.", "07"),
      checkpoint(`${career.title}`, "Practice professionally with impact.", "Keep learning, serving, and growing through experience.", "08"),
    ],
    creative: [
      checkpoint(currentStage, "Your current launch point.", "Start building a body of creative work now.", "01"),
      checkpoint("Foundational Practice", "Practice daily and study references.", "Create consistently across music, design, art, media, or performance.", "02"),
      checkpoint("Portfolio / Performances", "Make your work visible.", "Build a portfolio, channel, stage experience, or project archive.", "03"),
      checkpoint("Formal Training", "Choose education or mentorship that sharpens craft.", "Explore design schools, music academies, media programs, or apprenticeships.", "04"),
      checkpoint("Collaborations", "Work with peers and real audiences.", "Learn feedback, deadlines, teamwork, and client thinking.", "05"),
      checkpoint(`Emerging ${career.title}`, "Start professional-level work.", "Freelance, intern, perform, publish, or join a studio/team.", "06"),
      checkpoint("Signature Style", "Develop a recognizable identity.", "Refine your voice, niche, and creative process.", "07"),
      checkpoint("Professional Creator", "Build a sustainable creative career.", "Combine craft, audience, business, and consistency.", "08"),
    ],
    business: [
      checkpoint(currentStage, "Your current launch point.", "Observe problems, markets, and people around you.", "01"),
      checkpoint("Commerce / Flexible Track", "Choose subjects that build business literacy.", "Learn basics of economics, communication, data, and digital tools.", "02"),
      checkpoint("Small Projects", "Start experiments early.", "Try clubs, competitions, side projects, or small ventures.", "03"),
      checkpoint("Degree / Skill Path", `Build credentials for ${career.title}.`, "Explore BBA, commerce, economics, analytics, marketing, or entrepreneurship.", "04"),
      checkpoint("Internship / Case Work", "Learn how organizations operate.", "Work on real briefs, case competitions, and market research.", "05"),
      checkpoint(`Junior ${career.title}`, "Enter the field with practical skills.", "Build communication, analysis, and stakeholder management.", "06"),
      checkpoint("Manager / Founder Track", "Take ownership of outcomes.", "Lead projects, measure impact, and learn finance/strategy.", "07"),
      checkpoint("Strategic Leader", "Shape growth and direction.", "Develop judgment, people leadership, and long-term vision.", "08"),
    ],
    sports: [
      checkpoint(currentStage, "Your current launch point.", "Build disciplined practice, fitness, and reflection.", "01"),
      checkpoint("Training Foundation", "Develop technique and stamina.", "Work with coaches, track performance, and prevent injuries.", "02"),
      checkpoint("Competitions", "Test yourself in real events.", "Compete consistently and learn from performance data.", "03"),
      checkpoint("Sports Education", `Study or train toward ${career.title}.`, "Explore sports science, coaching, analytics, fitness, or management.", "04"),
      checkpoint("Mentorship / Team Exposure", "Learn from professionals.", "Join academies, clubs, internships, or analyst roles.", "05"),
      checkpoint(`Emerging ${career.title}`, "Start specialized work.", "Build credibility through performance, certifications, or portfolios.", "06"),
      checkpoint("Advanced Performance", "Grow through elite systems.", "Improve technique, strategy, recovery, and mental strength.", "07"),
      checkpoint("Professional Impact", "Create long-term sports value.", "Contribute as a performer, analyst, coach, or leader.", "08"),
    ],
    research: [
      checkpoint(currentStage, "Your current launch point.", "Stay curious and ask better questions.", "01"),
      checkpoint("Academic Foundation", "Choose subjects that strengthen inquiry.", "Build reading, writing, data, and communication skills.", "02"),
      checkpoint("Clubs / Competitions", "Explore ideas outside textbooks.", "Join olympiads, research clubs, debates, or community projects.", "03"),
      checkpoint("Relevant Degree", `Study a path aligned with ${career.title}.`, "Explore education, science, humanities, policy, or research programs.", "04"),
      checkpoint("Projects / Field Work", "Turn curiosity into evidence.", "Conduct small studies, surveys, papers, or teaching experiments.", "05"),
      checkpoint(`Junior ${career.title}`, "Enter professional research or public impact work.", "Build rigor, ethics, and strong documentation.", "06"),
      checkpoint("Specialization", "Deepen your domain expertise.", "Choose a focused question or field to master.", "07"),
      checkpoint("Thought Leader", "Create knowledge others use.", "Publish, teach, advise, and shape decisions.", "08"),
    ],
  };

  const skills = {
    technology: ["Python Basics", "Problem Solving", "HTML/CSS", "JavaScript", "GitHub", "DSA", "Full Stack Development", "AI & Cloud"],
    medical: ["Biology Foundations", "Chemistry Concepts", "Study Discipline", "Human Anatomy", "Communication", "Clinical Observation", "Ethics", "Specialization Basics"],
    creative: ["Daily Practice", "Creative References", "Tool Basics", "Portfolio Building", "Storytelling", "Audience Feedback", "Collaboration", "Personal Brand"],
    business: ["Business Basics", "Communication", "Spreadsheets", "Market Research", "Presentation", "Finance Basics", "Negotiation", "Strategy"],
    sports: ["Fitness Base", "Technique Practice", "Nutrition", "Performance Tracking", "Mental Strength", "Team Play", "Analytics", "Recovery"],
    research: ["Reading Skills", "Question Framing", "Note Taking", "Data Basics", "Writing", "Experiment Design", "Presentation", "Publication Mindset"],
  }[family].map((skill, index) =>
    checkpoint(skill, `Skill level ${index + 1} for ${career.title}.`, `Practice ${skill.toLowerCase()} through a small weekly challenge.`, `${index + 1}`)
  );

  return { careerRoadmap: careerPaths[family], skillPath: skills };
}

export default function CareerRoadmapPage() {
  const { flow = "career", careerId = "" } = useParams();
  const career = careerCatalog.find((item) => item.id === decodeURIComponent(careerId)) || careerCatalog[0];
  const profile = loadJson("nexora-profile", {});
  const futureProfile = loadJson(`nexora-future-profile-${flow}`, loadJson("nexora-latest-future-profile", {}));
  const roadmap = useMemo(() => generateRoadmaps(career, { ...profile, ...futureProfile }), [career, profile, futureProfile]);
  const [activePath, setActivePath] = useState("career");
  const [activeIndex, setActiveIndex] = useState(0);
  const [saveStatus, setSaveStatus] = useState("");

  function selectCheckpoint(path, index) {
    setActivePath(path);
    setActiveIndex(index);
    const progress = loadJson("nexora-roadmap-progress", []);
    localStorage.setItem(
      "nexora-roadmap-progress",
      JSON.stringify([{ career: career.title, path, checkpoint: index, date: new Date().toISOString() }, ...progress])
    );
  }

  function saveRoadmap() {
    const savedRoadmapsKey = getUserStorageKey("nexora-saved-roadmaps");
    const saved = loadJson(savedRoadmapsKey, []);
    const savedAt = new Date().toISOString();
    const roadmapEntry = {
      id: `${career.id}-${Date.now()}`,
      selectedCareer: career.title,
      career: career.title,
      careerId: career.id,
      flow,
      careerRoadmap: roadmap.careerRoadmap,
      skillBuildUpPath: roadmap.skillPath,
      roadmap,
      dateSaved: savedAt,
      savedAt,
      progressStatus: activeIndex > 0 ? "In Progress" : "Saved",
      userProgress: {
        activePath,
        activeIndex,
        completedCheckpoints: activeIndex,
      },
    };
    localStorage.setItem(
      savedRoadmapsKey,
      JSON.stringify([roadmapEntry, ...saved.filter((item) => item.careerId !== career.id)])
    );
    setSaveStatus("Roadmap saved to Dashboard > Saved Roadmaps");
  }

  function openCareerInsights() {
    const query = encodeURIComponent(`${career.title} Career Explained`);
    window.open(`https://www.youtube.com/results?search_query=${query}`, "_blank", "noopener,noreferrer");
  }

  const resourceQuery = encodeURIComponent(`${career.title} career path learning resources`);

  return (
    <section className="screen roadmap-screen">
      <BackArrow />
      <div className="roadmap-glow" aria-hidden="true" />
      <div className="roadmap-shell">
        <div className="roadmap-hero">
          <p className="kicker">{career.category}</p>
          <h1>{career.title} Journey Roadmap</h1>
          <p>Progress through your future like a game path: education, career milestones, and skills you can start building today.</p>
        </div>

        <GamePath
          label="Career Roadmap"
          pathId="career"
          steps={roadmap.careerRoadmap}
          activePath={activePath}
          activeIndex={activeIndex}
          onSelect={selectCheckpoint}
        />
        <GamePath
          label="Skill Build-Up Path"
          pathId="skill"
          steps={roadmap.skillPath}
          activePath={activePath}
          activeIndex={activeIndex}
          onSelect={selectCheckpoint}
        />

        <section className="resource-panel">
          <h2>Explore More About This Career</h2>
          <div className="resource-grid">
            <a href={`https://www.google.com/search?q=${resourceQuery}`} target="_blank" rel="noreferrer">Google Search Results</a>
            <a href={`https://www.google.com/search?q=${encodeURIComponent(`${career.title} career articles`)}`} target="_blank" rel="noreferrer">Career Articles</a>
            <a href={`https://www.google.com/search?q=${encodeURIComponent(`${career.title} learning resources`)}`} target="_blank" rel="noreferrer">Learning Resources</a>
            <a href={`https://www.google.com/search?q=${encodeURIComponent(`${career.title} industry information`)}`} target="_blank" rel="noreferrer">Industry Information</a>
          </div>
        </section>

        <div className="assessment-actions">
          <button className="nexora-button primary" type="button" onClick={openCareerInsights} title="Watch expert explanations and learn more about this career.">
            Career Insights
          </button>
          <button className="nexora-button ghost" type="button" onClick={saveRoadmap}>Save Roadmap</button>
          <Link className="nexora-button primary" to={`/career-insights/${flow}/${encodeURIComponent(career.id)}`}>Know More</Link>
          <a className="nexora-button primary" href={`https://www.google.com/search?q=${resourceQuery}`} target="_blank" rel="noreferrer">Explore Career Resources</a>
        </div>
        {saveStatus && <p className="roadmap-save-status" role="status">{saveStatus}</p>}
      </div>
    </section>
  );
}

function GamePath({ label, pathId, steps, activePath, activeIndex, onSelect }) {
  return (
    <section className="game-path-section">
      <h2>{label}</h2>
      <div className="game-path">
        <svg viewBox="0 0 1000 260" preserveAspectRatio="none" aria-hidden="true">
          <path d="M40 200 C180 20 300 260 440 120 S720 30 960 170" />
        </svg>
        {steps.map((step, index) => {
          const x = 6 + index * (88 / Math.max(1, steps.length - 1));
          const y = index % 2 === 0 ? 68 - (index % 3) * 13 : 28 + (index % 3) * 12;
          const isActive = activePath === pathId && activeIndex === index;
          const isComplete = activePath === pathId && activeIndex > index;
          return (
            <button
              className={`checkpoint ${isActive ? "active" : ""} ${isComplete ? "complete" : ""}`}
              key={step.title}
              style={{ left: `${x}%`, top: `${y}%` }}
              type="button"
              onClick={() => onSelect(pathId, index)}
            >
              {isActive && <span className="avatar">N</span>}
              <i>{step.icon}</i>
              <small>{step.title}</small>
            </button>
          );
        })}
      </div>
    </section>
  );
}
