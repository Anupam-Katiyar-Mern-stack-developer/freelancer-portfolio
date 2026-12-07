import { useRef, useState } from "react";
import { Code2, Expand, X } from "lucide-react";

export default function ProjectPreview({ src, title }) {
  const dialog = useRef(null);
  const [failed, setFailed] = useState(null);
  const visible = src && failed !== src;
  return <div className="case-preview">
    <div className="case-preview-toolbar"><span aria-hidden="true"><i /><i /><i /></span><span>PROJECT PREVIEW</span></div>
    {visible ? <button type="button" className="case-preview-open" onClick={() => dialog.current.showModal()} aria-label={`Expand ${title} image`}>
      <img src={src} alt={`${title} project preview`} onError={() => setFailed(src)} fetchPriority="high" />
      <span className="case-expand"><Expand size={15} /> View full image</span>
    </button> : <div className="case-preview-placeholder"><Code2 size={55} strokeWidth={1} /><span>{title}</span><small>PROJECT SHOWCASE</small></div>}
    <dialog ref={dialog} className="case-lightbox" aria-label={`${title} full image`} onClick={event => { if (event.target === event.currentTarget) dialog.current.close(); }}>
      <button type="button" autoFocus onClick={() => dialog.current.close()} aria-label="Close full image"><X size={24} /></button>
      {visible && <img src={src} alt={title} />}
    </dialog>
  </div>;
}
