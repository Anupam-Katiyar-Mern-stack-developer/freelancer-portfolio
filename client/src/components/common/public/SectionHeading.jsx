export default function SectionHeading({ eyebrow, title, description, action, number }) {
  return <div className="public-section-heading">
    <div>{eyebrow && <p className="public-eyebrow">{number && <span>{number} / </span>}{eyebrow}</p>}<h2>{title}</h2>{description && <p className="public-section-description">{description}</p>}</div>
    {action}
  </div>;
}
