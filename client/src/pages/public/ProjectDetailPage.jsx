import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { ArrowLeft, ArrowUpRight, Check, Copy, Github, Layers } from "lucide-react";
import useReduxQuery from "../../hooks/useReduxQuery.js";
import { fetchPublicProject } from "../../store/thunks/projects.thunks.js";
import { selectPublicProjects } from "../../store/selectors/site.selectors.js";
import Button from "../../components/common/Button.jsx";
import ContactCTA from "../../components/common/public/ContactCTA.jsx";
import ProjectCard from "../../components/common/public/ProjectCard.jsx";
import ProjectPreview from "../../components/common/public/ProjectPreview.jsx";
import { resolveImageUrl } from "../../lib/media.js";
import "../../styles/project-detail.css";

const webLink = value => /^https?:\/\//i.test(value || "") ? value : "";

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const query = useReduxQuery("projects", fetchPublicProject, slug);
  const projects = useSelector(selectPublicProjects);
  const [share, setShare] = useState({ slug: "", message: "" });
  const project = query.data?.project;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShare({ slug, message: "Link copied" });
    } catch { setShare({ slug, message: "Copy the link from your address bar" }); }
  }

  if (query.loading && !project) return <section className="container-shell case-loading" role="status" aria-label="Loading project"><div /><div /><div /><span>Loading project details…</span></section>;
  if (!project) return <section className="container-shell case-empty"><p className="public-eyebrow">PROJECT UNAVAILABLE</p><h1>Let’s find your next inspiration.</h1><p>{query.error || "This project may have moved or is no longer published."}</p><div className="case-actions"><Button to="/projects" variant="secondary"><ArrowLeft size={16} /> Back to work</Button>{query.error && <Button onClick={query.reload}>Try again</Button>}</div></section>;

  const image = resolveImageUrl(project.coverImage, project.coverImageKey);
  const liveUrl = webLink(project.liveUrl);
  const repoUrl = webLink(project.repoUrl);
  const sections = [["overview", "The overview", project.description || project.summary], ["challenge", "The challenge", project.problem], ["solution", "The solution", project.solution]].filter(([, , text]) => text?.trim());
  const features = project.features || [];
  const technologies = project.techStack || [];
  const related = projects.filter(item => item._id !== project._id).sort((a, b) => Number(b.category === project.category) - Number(a.category === project.category)).slice(0, 2);

  return <>
    <article className="case-study container-shell">
      <nav className="case-breadcrumb" aria-label="Breadcrumb"><Link to="/projects"><ArrowLeft size={14} /> All work</Link><span>/</span><span>{project.category || "Project"}</span></nav>
      <header className="case-header"><div><p className="public-eyebrow">A CLOSER LOOK / SELECTED WORK</p><h1>{project.title}</h1><p className="case-summary">{project.summary}</p></div><span className="case-category"><Layers size={16} />{project.category || "Web development"}</span></header>
      <div className="case-topline"><div className="case-actions">{liveUrl && <Button href={liveUrl}>Explore live project <ArrowUpRight size={16} /></Button>}{repoUrl && <Button href={repoUrl} variant="secondary"><Github size={16} /> Source code</Button>}</div><div className="case-share"><button type="button" onClick={copyLink}><Copy size={14} /> Copy project link</button><span role="status">{share.slug === slug ? share.message : ""}</span></div></div>
      {query.error && <p role="alert" className="public-form-message is-error">Couldn’t refresh this project. <button onClick={query.reload}>Retry</button></p>}
      <ProjectPreview key={slug} src={image} title={project.title} />
      <div className="case-body"><aside className="case-sidebar"><p className="public-eyebrow">INSIDE THE PROJECT</p><nav aria-label="Project sections">{sections.map(([id, title], index) => <a href={'#' + id} key={id}><span>0{index + 1}</span>{title}<ArrowUpRight size={14} /></a>)}{features.length > 0 && <a href="#features"><span>↗</span>Key features<ArrowUpRight size={14} /></a>}</nav>{technologies.length > 0 && <div className="case-stack"><h2>Built with</h2><div className="public-tags">{technologies.map((tech, index) => <span key={index}>{tech}</span>)}</div></div>}<Link className="case-enquiry" to="/contact">Have something similar in mind?<strong>Let’s build it <ArrowUpRight size={17} /></strong></Link></aside>
      <div className="case-content">{sections.map(([id, title, text], index) => <section id={id} key={id}><p className="public-eyebrow">0{index + 1} / THE STORY</p><h2>{title}</h2><p>{text}</p></section>)}{features.length > 0 && <section id="features"><p className="public-eyebrow">CRAFTED WITH PURPOSE</p><h2>The details that make it work.</h2><ul className="case-features">{features.map((feature, index) => <li key={index}><span><Check size={16} /></span>{feature}</li>)}</ul></section>}</div></div>
      {related.length > 0 && <section className="case-related"><div><p className="public-eyebrow">KEEP EXPLORING</p><h2>More from the workbench.</h2><Link to="/projects">View all work <ArrowUpRight size={16} /></Link></div><div className="public-project-grid">{related.map((item, index) => <ProjectCard key={item._id} project={item} index={index} />)}</div></section>}
      <div className="case-back"><Link to="/projects"><ArrowLeft size={16} /> Back to all projects</Link><span>Thoughtfully built. Down to the last detail.</span></div>
    </article>
    <ContactCTA />
  </>;
}
