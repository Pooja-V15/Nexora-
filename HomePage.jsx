import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import BackArrow from "../components/BackArrow.jsx";
import GlassCard from "../components/GlassCard.jsx";
import { deleteCurrentAccount, getCurrentUser, logout } from "../api/auth.js";
import { getUserStorageKey } from "../utils/userStorage.js";

const defaultProfile = {
  photo: "",
  name: "Nexora Explorer",
  email: "",
  ageGroup: "10-18",
  educationLevel: "Class 10",
  interests: ["AI", "Design"],
  careerInterests: ["AI Engineer", "Data Scientist", "Robotics Engineer", "UI/UX Designer", "Entrepreneur"],
};

const careerCategories = {
  Technology: ["Cloud Architect", "Product Manager", "IT Consultant", "Systems Analyst", "DevOps Engineer", "Network Engineer", "Blockchain Developer", "Technical Writer", "QA Engineer", "AR/VR Developer"],
  AI: ["AI Engineer", "Machine Learning Engineer", "Prompt Engineer", "AI Researcher", "Computer Vision Engineer", "NLP Engineer", "AI Ethics Specialist", "Robotics AI Engineer", "Generative AI Designer", "AI Product Strategist"],
  Software: ["Frontend Developer", "Backend Developer", "Full Stack Developer", "Mobile App Developer", "Game Developer", "Embedded Software Engineer", "Software Architect", "SaaS Developer", "API Engineer", "Open Source Maintainer"],
  Cybersecurity: ["Security Analyst", "Ethical Hacker", "SOC Analyst", "Cyber Forensics Expert", "Security Architect", "Cloud Security Engineer", "Malware Analyst", "GRC Consultant", "Penetration Tester", "Privacy Engineer"],
  "Data Science": ["Data Scientist", "Data Analyst", "Data Engineer", "Business Intelligence Analyst", "Statistician", "Analytics Consultant", "Data Visualization Designer", "Quant Analyst", "Database Administrator", "Research Analyst"],
  Medicine: ["Doctor", "Surgeon", "Pediatrician", "Psychiatrist", "Dermatologist", "Cardiologist", "Neurologist", "Radiologist", "Anesthesiologist", "Medical Researcher"],
  Healthcare: ["Nurse", "Physiotherapist", "Clinical Psychologist", "Nutritionist", "Pharmacist", "Public Health Specialist", "Occupational Therapist", "Medical Lab Technologist", "Hospital Administrator", "Genetic Counselor"],
  Engineering: ["Mechanical Engineer", "Civil Engineer", "Electrical Engineer", "Electronics Engineer", "Chemical Engineer", "Aerospace Engineer", "Biomedical Engineer", "Automobile Engineer", "Mechatronics Engineer", "Industrial Engineer"],
  Aviation: ["Pilot", "Aircraft Maintenance Engineer", "Air Traffic Controller", "Cabin Crew Manager", "Aviation Safety Officer", "Airport Operations Manager", "Flight Dispatcher", "Drone Pilot", "Aeronautical Engineer", "Aviation Analyst"],
  Business: ["Entrepreneur", "Business Analyst", "Operations Manager", "Strategy Consultant", "Sales Manager", "HR Manager", "Supply Chain Manager", "Project Manager", "Customer Success Manager", "Growth Manager"],
  Finance: ["Investment Banker", "Financial Analyst", "Chartered Accountant", "Actuary", "Portfolio Manager", "Risk Analyst", "Fintech Product Manager", "Tax Consultant", "Wealth Advisor", "Auditor"],
  Law: ["Lawyer", "Corporate Lawyer", "Criminal Lawyer", "Civil Rights Lawyer", "Legal Advisor", "Judge", "IP Lawyer", "Cyber Law Specialist", "Policy Analyst", "Mediator"],
  Design: ["UI/UX Designer", "Graphic Designer", "Product Designer", "Interior Designer", "Fashion Designer", "Motion Designer", "Service Designer", "Interaction Designer", "Brand Designer", "Design Researcher"],
  Architecture: ["Architect", "Urban Planner", "Landscape Architect", "Sustainable Architect", "Interior Architect", "Restoration Architect", "BIM Specialist", "Set Designer", "Real Estate Developer", "Construction Manager"],
  Marketing: ["Digital Marketer", "SEO Specialist", "Brand Manager", "Content Strategist", "Performance Marketer", "Market Researcher", "Social Media Manager", "PR Manager", "Campaign Manager", "Influencer Manager"],
  Media: ["Journalist", "Filmmaker", "Video Editor", "Animator", "Photographer", "Radio Host", "Podcast Producer", "Screenwriter", "News Anchor", "Media Planner"],
  Education: ["Teacher", "Professor", "EdTech Designer", "Career Counselor", "Special Educator", "Curriculum Designer", "Academic Researcher", "Online Course Creator", "School Principal", "Learning Experience Designer"],
  Research: ["Scientist", "Lab Researcher", "Field Researcher", "Policy Researcher", "Social Scientist", "Biotech Researcher", "Materials Scientist", "Research Coordinator", "Clinical Trial Manager", "Innovation Analyst"],
  Government: ["Civil Services Officer", "Diplomat", "Policy Maker", "Municipal Commissioner", "Public Administrator", "Election Officer", "Urban Governance Specialist", "Public Finance Officer", "Development Officer", "RTI Specialist"],
  Defence: ["Army Officer", "Navy Officer", "Air Force Officer", "Defence Analyst", "Intelligence Officer", "Cyber Defence Specialist", "Defence Engineer", "Paramilitary Officer", "Military Doctor", "Defence Lawyer"],
  Sports: ["Athlete", "Sports Coach", "Sports Analyst", "Fitness Trainer", "Sports Psychologist", "Sports Physiotherapist", "Team Manager", "Referee", "Sports Journalist", "Esports Player"],
  Arts: ["Fine Artist", "Illustrator", "Sculptor", "Art Director", "Museum Curator", "Art Therapist", "Comic Artist", "Painter", "Craft Designer", "Gallery Manager"],
  Music: ["Music Producer", "Singer", "Composer", "Sound Engineer", "Instrumentalist", "Music Teacher", "DJ", "Lyricist", "Background Score Composer", "Music Therapist"],
  Dance: ["Dancer", "Choreographer", "Dance Instructor", "Movement Therapist", "Stage Performer", "Dance Company Manager", "Classical Dancer", "Contemporary Dancer", "Dance Fitness Coach", "Performance Director"],
  "Content Creation": ["YouTuber", "Streamer", "Blogger", "Short-form Video Creator", "Content Writer", "Creator Manager", "Community Builder", "Newsletter Writer", "Educational Creator", "Travel Creator"],
  Entrepreneurship: ["Startup Founder", "Social Entrepreneur", "Small Business Owner", "Franchise Owner", "Venture Builder", "Creator Entrepreneur", "D2C Founder", "Tech Founder", "Impact Founder", "Solopreneur"],
  Agriculture: ["Agricultural Scientist", "AgriTech Founder", "Farm Manager", "Soil Scientist", "Food Technologist", "Horticulturist", "Dairy Technologist", "Agricultural Economist", "Organic Farming Consultant", "Irrigation Engineer"],
  "Environmental Science": ["Environmental Scientist", "Climate Analyst", "Sustainability Consultant", "Wildlife Conservationist", "Renewable Energy Engineer", "Marine Biologist", "Waste Management Expert", "Environmental Lawyer", "ESG Analyst", "Water Resource Specialist"],
  "Space Science": ["Astronomer", "Astrophysicist", "Space Scientist", "Satellite Engineer", "Mission Planner", "Planetary Scientist", "Rocket Engineer", "Space Data Analyst", "Remote Sensing Scientist", "Space Policy Analyst"],
};

const careerCatalog = Object.entries(careerCategories).flatMap(([category, careers]) => {
  const variants = careers.flatMap((career) => [
    career,
    `Junior ${career}`,
    `Senior ${career}`,
    `${career} Specialist`,
  ]);
  return variants.map((career, index) => ({ id: `${category}-${index}-${career}`, category, title: career }));
});

const homeCards = [
  {
    id: "career",
    title: "Career Discovery",
    subtitle: "Explore future professions.",
    type: "Career Discovery",
    assessmentFlow: "career",
  },
  {
    id: "passion",
    title: "Passion Discovery",
    subtitle: "Music, Dance, Sports, Arts.",
    type: "Passion Discovery",
    assessmentFlow: "passion",
  },
  {
    id: "askNexoraAI",
    title: "Ask Nexora AI",
    subtitle: "Chat with your personal AI career counselor.",
    type: "AI Counselor",
  },
  {
    id: "careerInsights",
    title: "Career Insights",
    subtitle: "Explore real guidance videos.",
    type: "Career Insights",
  },
];

const drawerItems = [
  ["home", "Home"],
  ["explorations", "My Explorations"],
  ["reports", "Saved Reports"],
  ["savedRoadmaps", "Saved Roadmaps"],
  ["notifications", "Notifications"],
  ["profile", "Profile"],
  ["settings", "Settings"],
  ["support", "Help & Support"],
  ["logout", "Logout"],
];

const starterState = {
  explorations: [],
  reports: [],
  wishlist: [],
  recommendations: [],
  notifications: [],
  achievements: [],
  parentModeUsed: false,
};

const fakeExplorationTitles = new Set(["Future Engineer Fit Check", "Creative Strengths Scan"]);
const fakeReportTitles = new Set(["AI Career Snapshot", "Interest Pattern Summary"]);

function cleanHubData(data) {
  return {
    ...starterState,
    ...(data || {}),
    explorations: Array.isArray(data?.explorations)
      ? data.explorations.filter((item) => !fakeExplorationTitles.has(item.title))
      : [],
    reports: Array.isArray(data?.reports)
      ? data.reports.filter((item) => !fakeReportTitles.has(item.title))
      : [],
    wishlist: Array.isArray(data?.wishlist) ? data.wishlist : [],
    recommendations: Array.isArray(data?.recommendations) ? data.recommendations : [],
    notifications: Array.isArray(data?.notifications) ? data.notifications : [],
    achievements: Array.isArray(data?.achievements) ? data.achievements : [],
    parentModeUsed: Boolean(data?.parentModeUsed),
  };
}

function loadStored(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export default function HomePage() {
  const navigate = useNavigate();
  const currentUser = getCurrentUser();
  const session = currentUser
    ? {
        accountType: currentUser.accountType || "User",
        name: currentUser.fullName || "Nexora Explorer",
        email: currentUser.email || "",
        phone: currentUser.phone || "",
      }
    : {};
  const [profile, setProfile] = useState(() => ({
    ...defaultProfile,
    ...loadStored("nexora-profile", {}),
    ...session,
  }));
  const [hubData, setHubData] = useState(() => cleanHubData(loadStored("nexora-hub-data", starterState)));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [activePanel, setActivePanel] = useState("home");
  const [activeJourney, setActiveJourney] = useState(null);
  const [careerInsightsOpen, setCareerInsightsOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [themePreference, setThemePreference] = useState(() => loadStored("nexora-theme", "dark"));
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!getCurrentUser()) {
      navigate("/login", { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    const systemLight = window.matchMedia?.("(prefers-color-scheme: light)").matches;
    const resolvedTheme = themePreference === "system" ? (systemLight ? "light" : "dark") : themePreference;
    document.documentElement.dataset.theme = resolvedTheme;
    localStorage.setItem("nexora-theme", JSON.stringify(themePreference));
  }, [themePreference]);

  useEffect(() => {
    localStorage.setItem("nexora-hub-data", JSON.stringify(hubData));
  }, [hubData]);

  useEffect(() => {
    ["nexora-compare-queries", "nexora-compare-careers", "nexora_compare_queries"].forEach((key) => {
      localStorage.removeItem(key);
    });
  }, []);

  function persistProfile(nextProfile) {
    setProfile(nextProfile);
    localStorage.setItem("nexora-profile", JSON.stringify(nextProfile));
  }

  function persistHubData(nextData) {
    setHubData(nextData);
    localStorage.setItem("nexora-hub-data", JSON.stringify(nextData));
  }

  function notify(message) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  }

  function startJourney(card) {
    if (card.id === "careerInsights") {
      setCareerInsightsOpen(true);
      return;
    }

    if (card.id === "askNexoraAI") {
      navigate("/ask-nexora-ai");
      return;
    }

    const journey = {
      id: Date.now(),
      title: card.title,
      type: card.type,
      date: new Date().toISOString().slice(0, 10),
      status: "Started",
    };
    persistHubData({ ...hubData, explorations: [journey, ...hubData.explorations] });
    if (card.assessmentFlow) {
      localStorage.setItem("nexora-active-journey", JSON.stringify(journey));
      navigate(`/assessment/${card.assessmentFlow}`);
      return;
    }
    setActiveJourney(journey);
    notify(`${card.title} journey started.`);
  }

  function openDrawerItem(itemId) {
    if (itemId === "logout") {
      logout();
      navigate("/login", { replace: true });
      return;
    }

    if (itemId === "profile") {
      setProfileOpen(true);
      setDrawerOpen(false);
      return;
    }

    setActivePanel(itemId);
    setActiveJourney(null);
    setDrawerOpen(false);
  }

  function deleteReport(reportId) {
    persistHubData({ ...hubData, reports: hubData.reports.filter((report) => report.id !== reportId) });
    notify("Report deleted.");
  }

  return (
    <section className="screen home-screen">
      {!profileOpen && !careerInsightsOpen && !drawerOpen && <BackArrow />}
      <div className="home-particles" aria-hidden="true">
        {Array.from({ length: 72 }).map((_, index) => (
          <span key={index} style={{ "--dot": index }} />
        ))}
      </div>
      <div className="home-visual-field" aria-hidden="true">
        <div className="home-career-orbit">
          <div className="home-hologram">
            <svg viewBox="0 0 220 360" role="img" focusable="false">
              <ellipse cx="110" cy="55" rx="35" ry="40" />
              <path d="M72 116 C86 92 134 92 148 116 L164 208 C171 249 149 317 110 336 C71 317 49 249 56 208 Z" />
              <path d="M77 126 C94 151 126 151 143 126" />
              <path d="M110 96 L110 334" />
              <path d="M63 178 C88 191 132 191 157 178" />
              <path d="M58 226 C84 242 136 242 162 226" />
              <path d="M72 288 C92 302 128 302 148 288" />
              <path d="M63 147 L28 214" />
              <path d="M157 147 L192 214" />
              <path d="M86 334 L70 356" />
              <path d="M134 334 L150 356" />
              <path d="M80 44 C96 34 124 34 140 44" />
              <path d="M80 65 C96 76 124 76 140 65" />
            </svg>
          </div>
          {["</>", "CAP", "▣", "↗", "IDEA", "AI"].map((symbol, index) => (
            <span className="home-orbit-symbol" key={symbol} style={{ "--orbit": index }}>
              {symbol}
            </span>
          ))}
        </div>
      </div>

      <header className="home-topbar">
        <button className="profile-trigger" type="button" onClick={() => setProfileOpen(true)} aria-label="Open profile">
          {profile.photo ? <img src={profile.photo} alt="" /> : <DefaultProfileAvatar name={profile.name} />}
        </button>
        <button className="menu-trigger" type="button" onClick={() => setDrawerOpen(true)} aria-label="Open dashboard menu">
          <span />
          <span />
          <span />
        </button>
      </header>

      <div className="home-center">
        {activeJourney ? (
          <JourneyPanel journey={activeJourney} onBack={() => setActiveJourney(null)} />
        ) : activePanel === "home" ? (
          <HomeHub profile={profile} onStartJourney={startJourney} />
        ) : (
          <DashboardPanel
            activePanel={activePanel}
            data={hubData}
            onOpenJourney={setActiveJourney}
            onDeleteReport={deleteReport}
            onDownload={() => notify("PDF download prepared. Backend export can connect next.")}
            onShare={() => notify("Share link copied.")}
            onOpenProfile={() => setProfileOpen(true)}
            onExploreCareers={() => setActivePanel("home")}
            themePreference={themePreference}
          onThemeChange={(theme) => {
            setThemePreference(theme);
            notify(`Theme changed to ${theme}.`);
          }}
          onRequestDeleteAccount={() => setDeleteConfirmOpen(true)}
        />
        )}
      </div>

      {drawerOpen && (
        <div className="drawer-layer" role="presentation">
          <button className="drawer-scrim" type="button" aria-label="Close dashboard menu" onClick={() => setDrawerOpen(false)} />
          <aside className="dashboard-drawer" aria-label="Dashboard drawer">
            <div className="drawer-head">
              <div>
                <p className="kicker">Dashboard</p>
                <h2>Nexora Hub</h2>
              </div>
              <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close dashboard drawer">
                X
              </button>
            </div>
            <nav className="drawer-nav">
              {drawerItems
                .map(([id, label]) => (
                  <button
                    key={id}
                    className={activePanel === id ? "active" : ""}
                    type="button"
                    onClick={() => openDrawerItem(id)}
                  >
                    {label}
                  </button>
                ))}
            </nav>
          </aside>
        </div>
      )}

      {profileOpen && (
        <ProfileModal
          profile={profile}
          onClose={() => setProfileOpen(false)}
          onSave={(nextProfile) => {
            persistProfile(nextProfile);
            setProfileOpen(false);
            notify("Profile saved.");
          }}
          onPhotoRemove={(nextProfile) => {
            persistProfile(nextProfile);
            notify("Profile photo removed successfully.");
          }}
          careerCatalog={careerCatalog}
          onLogout={() => {
            logout();
            navigate("/login", { replace: true });
          }}
        />
      )}

      {careerInsightsOpen && <CareerInsightsSearchModal onClose={() => setCareerInsightsOpen(false)} />}

      {deleteConfirmOpen && (
        <div className="modal-layer" role="dialog" aria-modal="true" aria-label="Delete account confirmation">
          <button className="modal-scrim" type="button" onClick={() => setDeleteConfirmOpen(false)} aria-label="Cancel account deletion" />
          <GlassCard className="delete-account-modal">
            <h1>Delete Account?</h1>
            <p>This will permanently remove your Nexora account, clear your saved data, and log you out immediately.</p>
            <div className="modal-actions">
              <button className="nexora-button ghost" type="button" onClick={() => setDeleteConfirmOpen(false)}>Cancel</button>
              <button
                className="submit-button danger-action"
                type="button"
                onClick={() => {
                  deleteCurrentAccount();
                  navigate("/login", { replace: true });
                }}
              >
                Delete Account
              </button>
            </div>
          </GlassCard>
        </div>
      )}

      {toast && <div className="toast-status">{toast}</div>}
    </section>
  );
}

function CareerInsightsSearchModal({ onClose }) {
  const [career, setCareer] = useState("");
  const [error, setError] = useState("");

  function exploreCareer() {
    const trimmedCareer = career.trim().replace(/\s+/g, " ");
    if (!trimmedCareer) {
      setError("Please enter a career to explore.");
      return;
    }

    setError("");
    const query = encodeURIComponent(`${trimmedCareer} Career Explained`);
    window.open(`https://www.youtube.com/results?search_query=${query}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="modal-layer" role="dialog" aria-modal="true" aria-label="Career insights">
      <BackArrow onClick={onClose} />
      <button className="modal-scrim" type="button" onClick={onClose} aria-label="Close career insights" />
      <GlassCard className="profile-modal career-insights-modal">
        <div className="modal-head">
          <div>
            <p className="kicker">YouTube Career Guidance</p>
            <h1>Career Insights</h1>
          </div>
          <button type="button" onClick={onClose} aria-label="Close career insights">X</button>
        </div>
        <p className="career-insights-copy">
          Explore real career guidance, opportunities, and expert explanations to understand your dream profession better.
        </p>
        <label className="career-insights-field">
          <span>Career</span>
          <input
            value={career}
            onChange={(event) => setCareer(event.target.value)}
            placeholder="Search for a career you want to explore..."
          />
        </label>
        {error && <p className="form-status error">{error}</p>}
        <div className="modal-actions">
          <button className="submit-button" type="button" onClick={exploreCareer}>
            Explore Career
          </button>
          <button className="nexora-button ghost" type="button" onClick={() => {
            setCareer("");
            setError("");
          }}>
            Clear
          </button>
          <button className="nexora-button ghost" type="button" onClick={onClose}>Close</button>
        </div>
      </GlassCard>
    </div>
  );
}

function HomeHub({ profile, onStartJourney }) {
  return (
    <div className="exploration-hub">
      <p className="kicker">Welcome, {profile.name}</p>
      <h1>What would you like to explore today?</h1>
      <div className="exploration-grid">
        {homeCards.map((card) => (
          <button className="exploration-card" key={card.id} type="button" onClick={() => onStartJourney(card)}>
            <span>{card.title}</span>
            <small>{card.subtitle}</small>
          </button>
        ))}
      </div>
    </div>
  );
}

function JourneyPanel({ journey, onBack }) {
  return (
    <GlassCard className="hub-panel journey-panel">
      <button className="back-link panel-back" type="button" onClick={onBack}>
        Back to hub
      </button>
      <p className="kicker">Next frame ready</p>
      <h1>{journey.title}</h1>
      <p>
        This selection is saved and can drive the questionnaire flow for {journey.type}. The next
        frame can continue from here with targeted questions, progress, and AI recommendations.
      </p>
      <div className="progress-shell">
        <span style={{ width: journey.status === "Completed" ? "100%" : "28%" }} />
      </div>
    </GlassCard>
  );
}

function DashboardPanel(props) {
  const { activePanel, data } = props;
  const titleMap = {
    explorations: "My Explorations",
    reports: "Saved Reports",
    savedRoadmaps: "Saved Roadmaps",
    notifications: "Notifications",
    settings: "Settings",
    support: "Help & Support",
  };

  return (
    <GlassCard className="hub-panel">
      <p className="kicker">Dashboard</p>
      <h1>{titleMap[activePanel]}</h1>
      {activePanel === "explorations" && (
        data.explorations.length ? (
          <ListRows
            rows={data.explorations}
            render={(item) => (
              <>
                <strong>{item.title}</strong>
                <span>{item.type} | {item.date} | {item.status}</span>
                <button type="button" onClick={() => props.onOpenJourney(item)}>Reopen</button>
              </>
            )}
          />
        ) : (
          <EmptyDashboardState
            title="No Explorations Yet"
            message="Your career explorations will appear here once you start discovering careers in Nexora."
            actionLabel="Explore Careers"
            onAction={props.onExploreCareers}
          />
        )
      )}
      {activePanel === "reports" && (
        <ListRows
          rows={data.reports}
          render={(report) => (
            <>
              <strong>{report.title}</strong>
              <span>{report.type} | {report.date}</span>
              <div className="row-actions">
                <button type="button">View</button>
                <button type="button" onClick={props.onDownload}>Download PDF</button>
                <button type="button" onClick={props.onShare}>Share</button>
                <button type="button" onClick={() => props.onDeleteReport(report.id)}>Delete</button>
              </div>
            </>
          )}
        />
      )}
      {activePanel === "savedRoadmaps" && <SavedRoadmaps />}
      {activePanel === "notifications" && <NotificationsPanel />}
      {activePanel === "settings" && (
        <SettingsPanel
          themePreference={props.themePreference}
          onThemeChange={props.onThemeChange}
          onDeleteAccount={props.onRequestDeleteAccount}
        />
      )}
      {activePanel === "support" && <SupportPanel />}
    </GlassCard>
  );
}

function ListRows({ rows, render }) {
  if (!rows.length) {
    return (
      <div className="feature-block">
        <p>No items yet.</p>
      </div>
    );
  }
  return <div className="panel-list">{rows.map((row) => <article key={row.id}>{render(row)}</article>)}</div>;
}

function EmptyDashboardState({ title, message, actionLabel, onAction }) {
  return (
    <div className="dashboard-empty-state">
      <h2>{title}</h2>
      <p>{message}</p>
      {actionLabel && <button className="panel-action" type="button" onClick={onAction}>{actionLabel}</button>}
    </div>
  );
}

function SavedRoadmaps() {
  const savedRoadmaps = loadStored(getUserStorageKey("nexora-saved-roadmaps"), []);

  if (!savedRoadmaps.length) {
    return (
      <div className="feature-block">
        <p>No saved roadmaps yet. Open a career journey and choose Save Roadmap to store it here.</p>
      </div>
    );
  }

  return (
    <div className="panel-list saved-roadmaps-list">
      {savedRoadmaps.map((item, index) => {
        const careerSteps = item.careerRoadmap || item.roadmap?.careerRoadmap || [];
        const skillSteps = item.skillBuildUpPath || item.roadmap?.skillPath || [];
        const careerName = item.selectedCareer || item.career || "Saved Career";
        const savedDate = item.dateSaved || item.savedAt;
        return (
          <article key={item.id || `${careerName}-${savedDate || index}`}>
            <strong>{careerName}</strong>
            <span>{careerSteps.length} career checkpoints | {skillSteps.length} skill checkpoints</span>
            <span>{item.progressStatus || "Saved"} | Saved {savedDate ? new Date(savedDate).toLocaleDateString() : "recently"}</span>
            {item.careerId ? (
              <Link className="panel-link" to={`/career-roadmap/${item.flow || "career"}/${encodeURIComponent(item.careerId)}`}>
                Reopen Roadmap
              </Link>
            ) : (
              <button type="button" disabled>Reopen unavailable</button>
            )}
          </article>
        );
      })}
    </div>
  );
}

function NotificationsPanel() {
  const [enabled, setEnabled] = useState(() => localStorage.getItem("nexora_notifications_enabled") === "true");
  const [status, setStatus] = useState(() => (enabled ? "Notifications Enabled" : "Notifications Disabled"));
  const [blocked, setBlocked] = useState(false);

  async function enableNotifications() {
    if (!("Notification" in window)) {
      setEnabled(false);
      setBlocked(true);
      setStatus("Browser notifications are blocked.");
      localStorage.setItem("nexora_notifications_enabled", "false");
      return;
    }

    const permission = Notification.permission === "granted"
      ? "granted"
      : await Notification.requestPermission();

    if (permission === "granted") {
      setEnabled(true);
      setBlocked(false);
      setStatus("Notifications Enabled");
      localStorage.setItem("nexora_notifications_enabled", "true");
      return;
    }

    setEnabled(false);
    setBlocked(true);
    setStatus("Browser notifications are blocked.");
    localStorage.setItem("nexora_notifications_enabled", "false");
  }

  function disableNotifications() {
    setEnabled(false);
    setBlocked(false);
    setStatus("Notifications Disabled");
    localStorage.setItem("nexora_notifications_enabled", "false");
  }

  return (
    <section className="notification-panel">
      <p>Choose whether Nexora can send you important updates and reminders.</p>
      <div className="notification-toggle" role="group" aria-label="Notification preference">
        <button className={enabled ? "selected" : ""} type="button" onClick={enableNotifications}>Enable Notifications</button>
        <button className={!enabled ? "selected" : ""} type="button" onClick={disableNotifications}>Disable Notifications</button>
      </div>
      <strong>{status}</strong>
      {blocked && <p>You can enable them from your browser settings.</p>}
    </section>
  );
}

function SettingsPanel({ themePreference, onThemeChange, onDeleteAccount }) {
  return (
    <>
      <div className="settings-section">
        <h2>Theme Selection</h2>
        <div className="theme-toggle" role="group" aria-label="Theme selection">
          {[
            ["light", "Light Mode"],
            ["dark", "Dark Mode"],
            ["system", "System Default"],
          ].map(([value, label]) => (
            <button
              className={themePreference === value ? "selected" : ""}
              type="button"
              key={value}
              onClick={() => onThemeChange(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="settings-grid">
        <button className="danger-setting" type="button" onClick={onDeleteAccount}>Delete Account</button>
      </div>
    </>
  );
}

function SupportPanel() {
  return (
    <section className="support-panel">
      <p>Need assistance? We're here to help you get the best experience with Nexora.</p>
      <article>
        <h2>Contact Nexora Support</h2>
        <p>If you're facing technical issues, have suggestions, or need assistance, you can contact the Nexora team.</p>
        <a href="mailto:support@nexora.app">support@nexora.app</a>
      </article>
      <article>
        <h2>Frequently Asked Questions</h2>
        <dl>
          <dt>How do I change my career preferences?</dt>
          <dd>You can update your preferences from the Settings section anytime.</dd>
          <dt>Why am I not receiving notifications?</dt>
          <dd>Check whether browser notifications are enabled in both Nexora and your browser settings.</dd>
          <dt>How do I start a new exploration?</dt>
          <dd>Visit the Explore Careers section and search for careers that interest you.</dd>
        </dl>
      </article>
      <article>
        <h2>Feedback</h2>
        <p>We value your feedback. Help us improve Nexora by sharing your ideas and suggestions.</p>
        <a className="panel-action" href="mailto:support@nexora.app?subject=Nexora%20Feedback">Send Feedback</a>
      </article>
    </section>
  );
}

function DefaultProfileAvatar({ name }) {
  return <span className="default-profile-avatar">{(name || "N").slice(0, 1).toUpperCase()}</span>;
}

function ProfileModal({ profile, careerCatalog, onClose, onSave, onLogout, onPhotoRemove }) {
  const [draft, setDraft] = useState({ ...profile, careerInterests: profile.careerInterests || [] });
  const [careerExplorerOpen, setCareerExplorerOpen] = useState(false);
  const [careerQuery, setCareerQuery] = useState("");
  const [careerCategory, setCareerCategory] = useState("All");
  const [selectedCareers, setSelectedCareers] = useState(draft.careerInterests || []);
  const categories = ["All", ...Object.keys(careerCategories)];
  const filteredCareers = careerCatalog
    .filter((career) => careerCategory === "All" || career.category === careerCategory)
    .filter((career) => career.title.toLowerCase().includes(careerQuery.toLowerCase()))
    .slice(0, 80);

  function updateField(event) {
    const { name, value } = event.target;
    setDraft((current) => ({ ...current, [name]: value }));
  }

  function updatePhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setDraft((current) => ({ ...current, photo: reader.result }));
    reader.readAsDataURL(file);
  }

  function removePhoto() {
    if (!window.confirm("Are you sure you want to remove your profile photo?")) return;
    const { photo: _removedPhoto, ...profileWithoutPhoto } = draft;
    const nextProfile = { ...profileWithoutPhoto, careerInterests: selectedCareers };
    setDraft({ ...nextProfile, photo: "" });
    onPhotoRemove(nextProfile);
  }

  function toggleInterest(interest) {
    const selected = draft.interests.includes(interest);
    setDraft((current) => ({
      ...current,
      interests: selected
        ? current.interests.filter((item) => item !== interest)
        : [...current.interests, interest],
    }));
  }

  function toggleCareer(careerTitle) {
    setSelectedCareers((current) =>
      current.includes(careerTitle)
        ? current.filter((career) => career !== careerTitle)
        : [...current, careerTitle]
    );
  }

  function saveCareerSelections() {
    setDraft((current) => ({ ...current, careerInterests: selectedCareers }));
    setCareerExplorerOpen(false);
  }

  function saveProfile() {
    onSave({ ...draft, careerInterests: selectedCareers });
  }

  return (
    <div className="modal-layer" role="dialog" aria-modal="true" aria-label="Profile management">
      <BackArrow onClick={onClose} />
      <button className="modal-scrim" type="button" onClick={onClose} aria-label="Close profile" />
      <GlassCard className="profile-modal">
        <div className="modal-head">
          <div>
            <p className="kicker">Profile</p>
            <h1>Your Nexora Profile</h1>
          </div>
          <button type="button" onClick={onClose} aria-label="Close profile">X</button>
        </div>
        <div className="profile-photo-row">
          <div className="profile-preview">{draft.photo ? <img src={draft.photo} alt="" /> : <DefaultProfileAvatar name={draft.name} />}</div>
          <div className="photo-actions">
            <label className="file-button">
              <span>Upload/Change Photo</span>
              <input type="file" accept="image/*" onChange={updatePhoto} />
            </label>
            {draft.photo && (
              <button className="nexora-button ghost" type="button" onClick={removePhoto}>
                Remove Photo
              </button>
            )}
          </div>
        </div>
        <div className="profile-form">
          <label><span>Name</span><input name="name" value={draft.name} onChange={updateField} /></label>
          <label><span>Email</span><input name="email" type="email" value={draft.email} onChange={updateField} /></label>
          <label><span>Age Group</span><select name="ageGroup" value={draft.ageGroup} onChange={updateField}><option>10-18</option><option>19-25</option><option>26-35</option><option>36-45</option><option>46-60</option></select></label>
          <label><span>Education Level</span><select name="educationLevel" value={draft.educationLevel} onChange={updateField}><option>Class 5</option><option>Class 6</option><option>Class 7</option><option>Class 8</option><option>Class 9</option><option>Class 10</option><option>PUC / 11th</option><option>PUC / 12th</option><option>Diploma</option><option>Undergraduate</option><option>Postgraduate</option><option>Working Professional</option></select></label>
        </div>
        <section className="career-manager" aria-label="Career interest manager">
          <div className="career-manager-head">
            <div>
              <p className="kicker">Career Interest Manager</p>
              <h2>Selected career interests</h2>
            </div>
            <button className="career-add-button" type="button" onClick={() => setCareerExplorerOpen(true)} aria-label="Add career interests">
              +
            </button>
          </div>
          <div className="career-chip-row">
            {selectedCareers.length ? (
              selectedCareers.map((career) => (
                <button key={career} type="button" onClick={() => toggleCareer(career)}>
                  {career}
                </button>
              ))
            ) : (
              <span>No career interests selected yet.</span>
            )}
          </div>
        </section>
        {careerExplorerOpen && (
          <section className="career-explorer" aria-label="Searchable career explorer">
            <div className="career-explorer-head">
              <div>
                <p className="kicker">500+ Careers</p>
                <h2>Career Explorer</h2>
              </div>
              <button type="button" onClick={() => setCareerExplorerOpen(false)} aria-label="Close career explorer">
                X
              </button>
            </div>
            <label>
              <span>Search careers</span>
              <input value={careerQuery} onChange={(event) => setCareerQuery(event.target.value)} placeholder="Search AI, medicine, sports, law..." />
            </label>
            <div className="category-filter" aria-label="Career category filters">
              {categories.map((category) => (
                <button
                  className={careerCategory === category ? "selected" : ""}
                  key={category}
                  type="button"
                  onClick={() => setCareerCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
            <div className="career-results">
              {filteredCareers.map((career) => (
                <button
                  className={selectedCareers.includes(career.title) ? "selected" : ""}
                  key={career.id}
                  type="button"
                  onClick={() => toggleCareer(career.title)}
                >
                  <strong>{career.title}</strong>
                  <span>{career.category}</span>
                </button>
              ))}
            </div>
            <div className="modal-actions">
              <button className="submit-button" type="button" onClick={saveCareerSelections}>
                Save Career Selections
              </button>
              <button className="nexora-button ghost" type="button" onClick={() => setSelectedCareers([])}>
                Clear
              </button>
            </div>
          </section>
        )}
        <div className="modal-actions">
          <button className="submit-button" type="button" onClick={saveProfile}>Save Profile</button>
          <button className="nexora-button ghost" type="button" onClick={onLogout}>Logout</button>
        </div>
      </GlassCard>
    </div>
  );
}
