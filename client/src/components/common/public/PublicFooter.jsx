import { Github, Linkedin, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { publicNavigation } from "./PublicHeader.jsx";

export default function PublicFooter({ settings, projects = [] }) {
  return <footer className="public-footer"><div className="container-shell">
    <div className="public-footer-main"><div><Link to="/" className="footer-brand">{settings.brandName || "Anukode Studio"}<span>®</span></Link><p>Thoughtful design. Reliable code.<br />Digital products with a purpose.</p><div className="public-socials">{settings.github && <a href={settings.github} target="_blank" rel="noreferrer" aria-label="GitHub (new tab)"><Github size={18} /></a>}{settings.linkedin && <a href={settings.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn (new tab)"><Linkedin size={18} /></a>}</div></div>
      <div><p className="footer-label">EXPLORE</p><nav aria-label="Footer navigation">{publicNavigation.slice(1).map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}</nav></div>
      <div><p className="footer-label">PROJECTS</p><nav aria-label="Featured projects">{projects.slice(0, 4).map(project => <Link key={project._id} to={`/projects/${project.slug}`}>{project.title}</Link>)}{projects.length === 0 && <Link to="/projects">View all projects</Link>}</nav></div>
      <div><p className="footer-label">SAY HELLO</p>{settings.email ? <a className="footer-email" href={`mailto:${settings.email}`}>{settings.email}<ArrowUpRight size={16} /></a> : <Link className="footer-email" to="/contact">Start a conversation <ArrowUpRight size={16} /></Link>}{settings.phone && <a className="footer-email footer-phone" href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}>{settings.phone}<ArrowUpRight size={16} /></a>}<p>{settings.location || "India"}<br />Working with businesses, everywhere.</p></div>
    </div><div className="public-footer-bottom"><span> {new Date().getFullYear()} {settings.brandName || "Anukode Studio"}</span><span>Built with care. Made to last.</span><a href="#top">Back to top ↑</a></div>
  </div></footer>;
}
