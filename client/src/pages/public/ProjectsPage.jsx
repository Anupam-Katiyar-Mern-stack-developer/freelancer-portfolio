import { useState } from "react";
import { useSelector } from "react-redux";
import { selectPublicProjects } from "../../store/selectors/site.selectors.js";
import PageBanner from "../../components/common/PageBanner.jsx";
import ProjectCard from "../../components/common/public/ProjectCard.jsx";
import ContactCTA from "../../components/common/public/ContactCTA.jsx";
import PublicDataState from "../../components/common/public/PublicDataState.jsx";

export default function ProjectsPage() {
  const projects = useSelector(selectPublicProjects);
  const [category, setCategory] = useState("All work");
  const categories = ["All work", ...new Set(projects.map(project => project.category).filter(Boolean))];
  const selected = categories.includes(category) ? category : "All work";
  const filtered = selected === "All work" ? projects : projects.filter(project => project.category === selected);
  return <>
    <PageBanner eyebrow="A SELECTION OF MY WORK" title={<>Ideas made <em>real.</em></>} description="Interfaces, applications and systems. Each built around a problem worth solving." />
    <section className="public-section"><div className="container-shell">
      {projects.length > 0 && <div className="public-project-filters" role="group" aria-label="Filter projects by category">{categories.map(item => <button type="button" key={item} aria-pressed={selected === item} onClick={() => setCategory(item)}>{item}</button>)}</div>}
      <div className="public-project-grid">{filtered.map((project, index) => <ProjectCard key={project._id} project={project} index={index} />)}</div>
      <PublicDataState empty={!filtered.length}>New work is on the way. In the meantime, I’d love to hear what you’re building.</PublicDataState>
    </div></section>
    <ContactCTA />
  </>;
}
