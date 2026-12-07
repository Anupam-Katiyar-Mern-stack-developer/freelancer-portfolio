import { useState } from "react";
import { ArrowUpRight, Code2 } from "lucide-react";
import { portfolio } from "../../../config/portfolio.js";

export default function Portrait({ imageUrl = "", compact = false }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const showImage = imageUrl && failedUrl !== imageUrl;
  return <div className={`portrait-composition ${compact ? "portrait-compact" : ""}`}>
    <span className="portrait-orbit" aria-hidden="true" />
    <div className="portrait-frame">
      {showImage ? <img src={imageUrl} alt={`${portfolio.name}, ${portfolio.role}`} fetchPriority={compact ? "auto" : "high"} onError={() => setFailedUrl(imageUrl)} />
        : <div className="portrait-monogram" aria-label={portfolio.name}><span>{portfolio.initials}<i>.</i></span><Code2 size={42} strokeWidth={1} aria-hidden="true" /></div>}
      <div className="portrait-caption"><span>{portfolio.name}</span><small>{portfolio.role}</small></div>
    </div>
    <div className="portrait-note"><span className="portrait-note-icon"><Code2 size={19} /></span><div><strong>Ideas into experiences.</strong><small>Designed. Developed. Delivered.</small></div><ArrowUpRight size={17} /></div>
    <span className="portrait-star" aria-hidden="true">✳</span>
  </div>;
}
