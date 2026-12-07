import { Link } from "react-router-dom";
import { ArrowUpRight, Code2 } from "lucide-react";
import { useState } from "react";
import { resolveImageUrl } from "../../../lib/media.js";

export default function ProjectCard({ project, index = 0 }) {
  const imageUrl = resolveImageUrl(project.coverImage, project.coverImageKey);
  const [failedUrl, setFailedUrl] = useState(null);
  return <Link to={`/projects/${project.slug}`} className={`public-project-card project-tone-${index % 3}`}>
    <div className="public-project-image">{imageUrl && failedUrl !== imageUrl ? <img src={imageUrl} alt={project.title} loading="lazy" onError={() => setFailedUrl(imageUrl)} /> : <div className="project-art"><Code2 strokeWidth={1} size={56} /><span>{project.title}</span></div>}<span className="project-open" aria-hidden="true"><ArrowUpRight size={22} /></span></div>
    <div className="public-project-meta"><span>{project.category || "Web development"}</span><span>{String(index + 1).padStart(2, "0")}</span></div>
    <h3>{project.title}</h3><p>{project.summary}</p>
    <div className="public-tags">{(project.techStack || []).slice(0, 4).map(tech => <span key={tech}>{tech}</span>)}</div>
  </Link>;
}
