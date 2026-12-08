import { ArrowUpRight, Braces, Code2, Database, GitBranch } from "lucide-react";
import { Link } from "react-router-dom";
import SectionHeading from "./SectionHeading.jsx";
import PublicDataState from "./PublicDataState.jsx";

const categoryIcons = {
  Frontend: Code2,
  Backend: Braces,
  Database,
  Other: GitBranch,
};

function categoryFor(skill) {
  const category = `${skill.category || ""} ${skill.name || ""}`.toLowerCase();
  if (/front.?end|react|javascript|typescript|html|css|tailwind|vue|angular|ui/.test(category)) return "Frontend";
  if (/back.?end|node|express|api|server|php|java|python|\.net/.test(category)) return "Backend";
  if (/database|mongo|postgres|mysql|sql|redis|firebase|supabase/.test(category)) return "Database";
  if (/other|version|git|github|gitlab|bitbucket|control|tool/.test(category)) return "Other";
  const label = (skill.category || "Other").trim();
  return ["frontend", "backend", "database"].includes(label.toLowerCase()) ? label[0].toUpperCase() + label.slice(1).toLowerCase() : "Other";
}

function levelDetails(level = "") {
  const normalized = level.trim().toLowerCase();
  if (normalized.includes("advanc")) return { label: "Advanced", value: 88 };
  if (normalized.includes("intermed")) return { label: "Intermediate", value: 64 };
  if (normalized.includes("begin") || normalized.includes("basic")) return { label: "Beginner", value: 36 };
  if (/^\d+(\.\d+)?%?$/.test(normalized)) {
    const value = Math.min(100, Math.max(0, Number.parseFloat(normalized)));
    return { label: level, value };
  }
  return { label: level || "Developing", value: 55 };
}

export default function SkillsSection({ skills = [], number, eyebrow = "Skills & tools", title = <>A toolkit built<br />for the <em>work.</em></>, description = "A look at the technologies I use, grouped by where they fit." }) {
  const groups = ["Frontend", "Backend", "Database", "Other"]
    .map(category => [category, skills.filter(skill => categoryFor(skill) === category)])
    .filter(([, items]) => items.length);

  return <section className="public-section public-skills-section">
    <div className="container-shell">
      <SectionHeading number={number} eyebrow={eyebrow} title={title} description={description} />
      {groups.length ? <div className="public-skill-groups">{groups.map(([category, items]) => {
        const Icon = categoryIcons[category];
        return <article className="public-skill-group" key={category}>
          <header><span className="public-skill-icon"><Icon size={18} aria-hidden="true" /></span><div><p className="public-eyebrow">TECHNOLOGY</p><h3>{category}</h3></div><span className="public-skill-count">{String(items.length).padStart(2, "0")}</span></header>
          <div className="public-skill-list">{items.map((skill, index) => {
            const proficiency = levelDetails(skill.level);
            return <div className="public-skill-item" key={skill._id} style={{ "--skill-progress": `${proficiency.value}%`, "--skill-delay": `${index * 90}ms` }}>
              <div className="public-skill-item-heading"><strong>{skill.name}</strong><span>{proficiency.label}</span></div>
              <div className="public-skill-meter" role="img" aria-label={`${skill.name}: ${proficiency.label}`}><span /></div>
            </div>;
          })}</div>
        </article>;
      })}</div> : <PublicDataState empty>The skills list is being updated.</PublicDataState>}
      <Link className="public-text-link public-skills-link" to="/tech-stack">Explore the full tech stack <ArrowUpRight size={16} /></Link>
    </div>
  </section>;
}
