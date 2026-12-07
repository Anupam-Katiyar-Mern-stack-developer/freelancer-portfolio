export default function PageBanner({ title, description, eyebrow = "ANUKODE STUDIO" }) {
  return <section className="public-page-banner"><div className="container-shell">
    <p className="public-eyebrow">{eyebrow}</p>
    <h1>{title}</h1>
    {description && <p>{description}</p>}
  </div></section>;
}
