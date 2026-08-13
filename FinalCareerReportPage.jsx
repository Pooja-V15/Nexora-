import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import BackArrow from "../components/BackArrow.jsx";
import { careerCatalog } from "../data/careerDatabase.js";

function loadJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") || fallback;
  } catch {
    return fallback;
  }
}

function readableTrait(trait = "") {
  return trait.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase());
}

function normalizeScore(score, fallback = 6) {
  const value = Number(score);
  if (!Number.isFinite(value)) return fallback;
  return value > 10 ? value / 10 : value;
}

function average(values, fallback = 6) {
  const valid = values.map((value) => Number(value)).filter(Number.isFinite);
  if (!valid.length) return fallback;
  return valid.reduce((total, value) => total + value, 0) / valid.length;
}

function displayCareerName(title = "") {
  return title.replace(/^(Junior|Senior|Lead|Future|Strategic)\s+/i, "");
}

function canonicalCareerName(title = "") {
  return displayCareerName(title).toLowerCase();
}

function findCareerByName(title) {
  const key = canonicalCareerName(title);
  return (
    careerCatalog.find((career) => canonicalCareerName(career.title) === key) ||
    careerCatalog.find((career) => canonicalCareerName(career.title).includes(key)) ||
    careerCatalog[0]
  );
}

function getCareerMatch(careerTitle, storedMatches) {
  const match = storedMatches.find((item) => canonicalCareerName(item.title || item.careerName) === canonicalCareerName(careerTitle));
  return Math.min(99, Math.max(45, Number(match?.match || 68)));
}

function getSimulationScore(careerTitle) {
  const scores = loadJson("nexora-simulation-scores", []);
  if (Array.isArray(scores)) {
    const score = scores.find((item) => item.career === careerTitle || item.careerName === careerTitle)?.score;
    return Math.min(99, Math.max(40, Number(score || 64)));
  }
  return Math.min(99, Math.max(40, Number(scores?.[careerTitle] || 64)));
}

function careerFamily(career) {
  const category = career.category;
  if (["Medicine", "Healthcare"].includes(category)) return "healthcare";
  if (["Design", "Arts", "Music", "Dance", "Media", "Content Creation"].includes(category)) return "creative";
  if (["Business", "Finance", "Marketing", "Entrepreneurship", "Finance"].includes(category)) return "business";
  if (["Sports"].includes(category)) return "sports";
  if (["Education", "Research", "Government"].includes(category)) return "research";
  return "technology";
}

function scoreCareerForReport(career, scores, storedMatches) {
  const requirements = Object.keys(career.requirements || {});
  const personalityAlignment = average(requirements.map((trait) => normalizeScore(scores[trait], 6))) * 10;
  const careerInterestMatch = getCareerMatch(career.title, storedMatches);
  const simulationPerformance = getSimulationScore(career.title);
  const skillAlignment = average(Object.values(scores || {}).map((score) => normalizeScore(score, 6))) * 10;
  const fitIndex = Math.round(
    careerInterestMatch * 0.4 +
      personalityAlignment * 0.3 +
      simulationPerformance * 0.2 +
      skillAlignment * 0.1
  );

  return {
    ...career,
    title: displayCareerName(career.title),
    careerInterestMatch: Math.round(careerInterestMatch),
    personalityAlignment: Math.round(personalityAlignment),
    simulationPerformance: Math.round(simulationPerformance),
    skillAlignment: Math.round(skillAlignment),
    fitIndex: Math.min(99, Math.max(40, fitIndex)),
  };
}

function buildRoadmap(career, educationLevel = "Current Stage") {
  const family = careerFamily(career);
  const maps = {
    technology: [educationLevel, "Science / CS Foundation", "Projects and Portfolio", "Relevant Degree", "Internship", `Junior ${displayCareerName(career.title)}`, "Senior Role", "Tech Lead"],
    healthcare: [educationLevel, "Science Biology Track", "Entrance Preparation", "Professional Degree", "Clinical Exposure", "Internship / Residency", "Specialization", displayCareerName(career.title)],
    creative: [educationLevel, "Daily Craft Practice", "Portfolio / Performances", "Formal Training", "Collaborations", `Emerging ${displayCareerName(career.title)}`, "Signature Style", "Professional Creator"],
    business: [educationLevel, "Business Foundations", "Small Projects", "Degree / Skill Path", "Internship / Case Work", `Junior ${displayCareerName(career.title)}`, "Manager / Founder Track", "Strategic Leader"],
    sports: [educationLevel, "Training Foundation", "Competitions", "Sports Education", "Mentorship / Team Exposure", `Emerging ${displayCareerName(career.title)}`, "Advanced Performance", "Professional Impact"],
    research: [educationLevel, "Academic Foundation", "Clubs / Competitions", "Relevant Degree", "Projects / Field Work", `Junior ${displayCareerName(career.title)}`, "Specialization", "Thought Leader"],
  };
  return maps[family];
}

function buildPersonalitySummary(scores, futureProfile, topCareer) {
  const statements = [];
  const value = (trait) => normalizeScore(scores?.[trait], 0);

  if (value("analyticalThinking") >= 8 || value("problemSolving") >= 8) {
    statements.push("You approach challenges methodically and show strong problem-solving instincts.");
  }
  if (value("creativity") >= 8 || value("artisticInterest") >= 8) {
    statements.push("You enjoy exploring original ideas and thrive when there is room to create.");
  }
  if (value("leadership") >= 7.5 || value("communication") >= 7.5) {
    statements.push("You can influence others through clear communication and growing leadership confidence.");
  }
  if (value("empathy") >= 7.5 || value("teamwork") >= 7.5) {
    statements.push("You read people well and can grow quickly in collaborative, people-centered environments.");
  }
  if (value("technologyInterest") >= 8) {
    statements.push("Your interest in digital systems makes technical exploration a natural direction.");
  }
  if (value("businessOrientation") >= 7.5 || value("entrepreneurship") >= 7.5) {
    statements.push("You show potential for spotting opportunities and turning ideas into practical outcomes.");
  }
  if (!statements.length && futureProfile?.aiSummary) statements.push(futureProfile.aiSummary);
  if (!statements.length) statements.push(`Your profile suggests steady growth potential for ${displayCareerName(topCareer.title)} when learning is connected to real projects and feedback.`);

  return statements.slice(0, 4).join(" ");
}

function buildStrengths(scores, futureProfile) {
  const mapped = [];
  const add = (condition, items) => {
    if (condition) mapped.push(...items);
  };
  const value = (trait) => normalizeScore(scores?.[trait], 0);

  add(value("analyticalThinking") >= 7.6 || value("problemSolving") >= 7.6, ["Problem Solving", "Logical Reasoning"]);
  add(value("creativity") >= 7.6 || value("artisticInterest") >= 7.6, ["Innovation", "Adaptability"]);
  add(value("communication") >= 7.4 || value("teamwork") >= 7.4, ["Teamwork", "Communication"]);
  add(value("technologyInterest") >= 7.6, ["Technical Curiosity", "Digital Fluency"]);
  add(value("leadership") >= 7.4, ["Leadership", "Ownership"]);
  add(value("empathy") >= 7.4, ["Empathy", "Supportive Thinking"]);
  add(value("businessOrientation") >= 7.4 || value("entrepreneurship") >= 7.4, ["Strategic Thinking", "Initiative"]);
  add(value("sportsOrientation") >= 7.4, ["Discipline", "Performance Focus"]);

  return [...new Set([...mapped, ...(futureProfile?.strengths || [])])].slice(0, 5);
}

function buildImprovements(scores) {
  const suggestions = {
    analyticalThinking: "Review one complex problem weekly and write the reasoning steps.",
    problemSolving: "Solve small practical challenges and reflect on faster solution paths.",
    creativity: "Create one quick prototype, sketch, or concept every week.",
    leadership: "Lead small tasks in group projects to build decision confidence.",
    communication: "Practice explaining ideas in short presentations and peer discussions.",
    empathy: "Ask more follow-up questions when understanding user or team needs.",
    teamwork: "Join shared projects where roles, deadlines, and feedback are clear.",
    technologyInterest: "Spend 20 minutes daily exploring beginner-friendly technical tools.",
    businessOrientation: "Study one real company each week and identify how it creates value.",
    entrepreneurship: "Test small ideas with real users before building big plans.",
    artisticInterest: "Build a visible portfolio and seek structured feedback.",
    sportsOrientation: "Track training, recovery, and consistency with measurable goals.",
  };

  return Object.entries(scores || {})
    .map(([trait, score]) => ({ trait, score: normalizeScore(score, 6), suggestion: suggestions[trait] || `Build ${readableTrait(trait).toLowerCase()} through practice, feedback, and small weekly goals.` }))
    .sort((a, b) => a.score - b.score)
    .slice(0, 4);
}

function buildGrowthRecommendations(topCareer, strengths) {
  const family = careerFamily(topCareer);
  const base = {
    technology: ["Build portfolio projects on GitHub.", "Practice coding challenges and logic puzzles.", "Join hackathons or technology clubs.", "Explore internships, open-source work, and workshops."],
    healthcare: ["Strengthen biology and chemistry fundamentals.", "Volunteer or shadow professionals where possible.", "Practice disciplined study routines.", "Explore healthcare workshops and science fairs."],
    creative: ["Publish portfolio work consistently.", "Practice with feedback from mentors and audiences.", "Collaborate on real creative projects.", "Learn tools used by professionals in the field."],
    business: ["Join case competitions or entrepreneurship clubs.", "Practice presentations and market research.", "Build a small project or micro-business.", "Learn spreadsheets, analytics, and basic finance."],
    sports: ["Keep a performance training log.", "Compete regularly and review feedback.", "Learn nutrition, recovery, and sports psychology basics.", "Work with coaches or mentors to improve technique."],
    research: ["Read deeply and summarize what you learn.", "Join research, debate, or academic clubs.", "Practice writing evidence-based explanations.", "Build small field projects or surveys."],
  }[family];

  if (strengths.includes("Communication")) return [...base.slice(0, 3), "Use communication strength to present your projects confidently."];
  return base;
}

function learningResources(topCareer) {
  const family = careerFamily(topCareer);
  const resources = {
    technology: ["freeCodeCamp", "CS50", "LeetCode", "Roadmap.sh"],
    healthcare: ["Khan Academy Medicine", "Osmosis", "Coursera Health", "WHO Academy"],
    creative: ["Behance", "Figma Learn", "Adobe Tutorials", "Coursera Design"],
    business: ["HubSpot Academy", "Coursera Business", "Investopedia", "Y Combinator Startup School"],
    sports: ["Sports Science Exchange", "CoachTube", "Coursera Sports", "TrainingPeaks"],
    research: ["edX", "Google Scholar", "Khan Academy", "Coursera Research Methods"],
  };
  return resources[family] || ["Coursera", "edX", "YouTube Career Guides", "Roadmap.sh"];
}

function finalRecommendation(topThree) {
  const [first, second] = topThree;
  if (!first) return "Complete your Nexora flow to receive a stronger final recommendation.";
  const firstTitle = displayCareerName(first.title);
  const secondTitle = second ? displayCareerName(second.title) : "";
  const gap = second ? first.fitIndex - second.fitIndex : 12;
  const entrepreneurshipHigh = topThree.some((career) => /entrepreneur|founder|business/i.test(career.title) && career.fitIndex >= 75);

  if (gap > 10) {
    return `Nexora recommends focusing first on ${firstTitle}. It stands clearly ahead based on your interest match, personality alignment, simulation performance, and skill readiness.${entrepreneurshipHigh ? " Your profile also shows entrepreneurial potential, so keep building initiative and market awareness." : ""}`;
  }
  if (Math.abs(gap) <= 5 && secondTitle) {
    return `Nexora sees both ${firstTitle} and ${secondTitle} as strong pathways. Explore both through projects, mentorship, and real-world exposure before choosing a deeper specialization.${entrepreneurshipHigh ? " Entrepreneurial thinking can strengthen either path." : ""}`;
  }
  return `Nexora recommends starting with ${firstTitle}, while keeping ${secondTitle || "your next strongest option"} as a practical alternative. Use the next few months to compare both through skills, projects, and guided exploration.${entrepreneurshipHigh ? " Your entrepreneurial potential is worth nurturing alongside your main path." : ""}`;
}

function fileSafeName(name = "Nexora_Student") {
  return name
    .trim()
    .replace(/[^a-z0-9]+/gi, "_")
    .replace(/^_+|_+$/g, "") || "Nexora_Student";
}

function buildReport(flow, careerId) {
  const currentUser = loadJson("nexora_current_user", {});
  const profile = loadJson("nexora-profile", {});
  const futureProfile = loadJson(`nexora-future-profile-${flow}`, loadJson("nexora-latest-future-profile", {}));
  const scores = futureProfile?.assessmentScores || {};
  const storedMatches = loadJson("nexora-top-career-matches", []);
  const selectedCareer = careerCatalog.find((career) => career.id === decodeURIComponent(careerId)) || findCareerByName(storedMatches[0]?.title || storedMatches[0]?.careerName);
  const candidateNames = [selectedCareer.title, ...storedMatches.map((item) => item.title || item.careerName)].filter(Boolean);
  const uniqueCareers = [...new Map(candidateNames.map((title) => {
    const career = findCareerByName(title);
    return [canonicalCareerName(career.title), career];
  })).values()];
  const topThree = uniqueCareers
    .map((career) => scoreCareerForReport(career, scores, storedMatches))
    .sort((a, b) => b.fitIndex - a.fitIndex)
    .slice(0, 3);
  const topCareer = topThree[0] || scoreCareerForReport(selectedCareer, scores, storedMatches);
  const strengths = buildStrengths(scores, futureProfile);
  const improvements = buildImprovements(scores);

  return {
    student: {
      name: profile.name || currentUser.fullName || "Nexora Student",
      email: profile.email || currentUser.email || "Not provided",
      phone: currentUser.phone || "Not provided",
      ageGroup: profile.ageGroup || "Not selected",
      educationLevel: profile.educationLevel || "Not selected",
      reportDate: new Date().toLocaleDateString(),
    },
    personalitySummary: buildPersonalitySummary(scores, futureProfile, topCareer),
    topThree,
    simulation: topThree.map((career) => ({
      career: career.title,
      score: career.simulationPerformance,
      indicator: career.simulationPerformance >= 80 ? "Strong readiness" : career.simulationPerformance >= 65 ? "Developing readiness" : "Needs guided practice",
    })),
    strengths,
    improvements,
    roadmaps: topThree.map((career) => ({ career: career.title, steps: buildRoadmap(career, profile.educationLevel || "Current Stage") })),
    growthRecommendations: buildGrowthRecommendations(topCareer, strengths),
    learningResources: learningResources(topCareer),
    finalRecommendation: finalRecommendation(topThree),
  };
}

export default function FinalCareerReportPage() {
  const { flow = "career", careerId = "" } = useParams();
  const report = useMemo(() => buildReport(flow, careerId), [flow, careerId]);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState("");

  async function exportReportAsPdf() {
    const reportElement = document.getElementById("nexora-final-report");
    if (!reportElement) {
      setExportError("Unable to generate the PDF. Please try again.");
      return;
    }

    setIsExporting(true);
    setExportError("");

    try {
      const canvas = await html2canvas(reportElement, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
      });
      const imageData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 8;
      const imageWidth = pageWidth - margin * 2;
      const imageHeight = (canvas.height * imageWidth) / canvas.width;
      const pageContentHeight = pageHeight - margin * 2;

      let heightLeft = imageHeight;
      let yPosition = margin;

      pdf.addImage(imageData, "PNG", margin, yPosition, imageWidth, imageHeight);
      heightLeft -= pageContentHeight;

      while (heightLeft > 0) {
        pdf.addPage();
        yPosition = margin - (imageHeight - heightLeft);
        pdf.addImage(imageData, "PNG", margin, yPosition, imageWidth, imageHeight);
        heightLeft -= pageContentHeight;
      }

      pdf.save(`Nexora_Future_Report_${fileSafeName(report.student.name)}.pdf`);
    } catch (error) {
      console.error("Nexora PDF export failed:", error);
      setExportError("Unable to generate the PDF. Please try again.");
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <section className="screen final-report-screen">
      <BackArrow />
      <div className="final-report-shell">
        <div className="report-export-bar">
          <button
            className="nexora-button primary report-print-action"
            type="button"
            onClick={exportReportAsPdf}
            disabled={isExporting}
          >
            {isExporting ? "Generating PDF..." : "Export as PDF"}
          </button>
          {exportError && <p role="alert">{exportError}</p>}
        </div>

        <div id="nexora-final-report">
          <header className="final-report-hero">
            <h1>NEXORA FUTURE REPORT</h1>
            <p>A deterministic, instant report generated from your Nexora profile, assessment results, career matches, roadmaps, and simulation signals.</p>
          </header>

          <ReportSection title="Student Details">
            <div className="report-detail-grid">
              {Object.entries(report.student).map(([key, value]) => (
                <article key={key}>
                  <span>{readableTrait(key)}</span>
                  <strong>{value}</strong>
                </article>
              ))}
            </div>
          </ReportSection>

          <ReportSection title="Personality Summary">
            <p className="report-lead">{report.personalitySummary}</p>
          </ReportSection>

          <ReportSection title="Top Career Matches">
            <div className="report-match-list">
              {report.topThree.map((career, index) => (
                <article key={career.id}>
                  <span>{index + 1}</span>
                  <div>
                    <strong>{career.title}</strong>
                    <small>{career.category}</small>
                  </div>
                  <b>{career.fitIndex}%</b>
                </article>
              ))}
            </div>
          </ReportSection>

          <ReportSection title="Simulation Performance">
            <div className="report-bars">
              {report.simulation.map((item) => (
                <article key={item.career}>
                  <div><strong>{item.career}</strong><span>{item.score}%</span></div>
                  <i><span style={{ width: `${item.score}%` }} /></i>
                  <small>{item.indicator}</small>
                </article>
              ))}
            </div>
          </ReportSection>

          <ReportSection title="Strengths">
            <div className="report-chip-row">
              {report.strengths.map((strength) => <span key={strength}>{strength}</span>)}
            </div>
          </ReportSection>

          <ReportSection title="Areas for Improvement">
            <div className="report-improvement-grid">
              {report.improvements.map((item) => (
                <article key={item.trait}>
                  <strong>{readableTrait(item.trait)}</strong>
                  <span>{item.score.toFixed(1)}/10</span>
                  <p>{item.suggestion}</p>
                </article>
              ))}
            </div>
          </ReportSection>

          <ReportSection title="Career Roadmaps">
            <div className="report-roadmaps">
              {report.roadmaps.map((roadmap) => (
                <article key={roadmap.career}>
                  <h3>{roadmap.career}</h3>
                  <div>
                    {roadmap.steps.map((step, index) => (
                      <span key={`${roadmap.career}-${step}`}>{index + 1}. {step}</span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </ReportSection>

          <ReportSection title="Growth Recommendations">
            <ul className="report-list">
              {report.growthRecommendations.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </ReportSection>

          <ReportSection title="Learning Resources">
            <div className="report-chip-row">
              {report.learningResources.map((resource) => <span key={resource}>{resource}</span>)}
            </div>
          </ReportSection>

          <ReportSection title="Final Career Fit Index">
            <div className="report-fit-index">
              {report.topThree.map((career) => (
                <article key={career.id}>
                  <strong>{career.title}</strong>
                  <span>{career.fitIndex}%</span>
                  <div className="fit-breakdown">
                    <small>Interest {career.careerInterestMatch}%</small>
                    <small>Personality {career.personalityAlignment}%</small>
                    <small>Simulation {career.simulationPerformance}%</small>
                    <small>Skills {career.skillAlignment}%</small>
                  </div>
                </article>
              ))}
            </div>
          </ReportSection>

          <ReportSection title="Nexora Final Recommendation">
            <p className="report-lead">{report.finalRecommendation}</p>
          </ReportSection>
        </div>

        <footer className="assessment-actions report-actions">
          <Link className="nexora-button ghost" to={`/skill-gap-analyzer/${flow}/${encodeURIComponent(careerId)}`}>Back to Skill Gap</Link>
          <Link className="nexora-button primary" to="/home">Return to Dashboard</Link>
        </footer>
      </div>
    </section>
  );
}

function ReportSection({ title, children }) {
  return (
    <section className="final-report-section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}
