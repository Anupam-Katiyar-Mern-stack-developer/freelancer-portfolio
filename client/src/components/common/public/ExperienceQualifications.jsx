import { ArrowUpRight } from "lucide-react";
import SectionHeading from "./SectionHeading.jsx";

function parseItems(value = "") {
  return value.split("\n").map(line => line.trim()).filter(Boolean).map((line, index) => {
    const [title, organization, period] = line.split("|").map(part => part.trim());
    return { title, organization, period, key: `${line}-${index}` };
  });
}

function ItemList({ title, items }) {
  if (!items.length) return null;
  return <div className="experience-qualification-column">
    <p className="public-eyebrow">{title}</p>
    <div className="experience-qualification-list">{items.map(item => <article key={item.key}>
      <ArrowUpRight size={16} aria-hidden="true" />
      <div><h3>{item.title}</h3>{item.organization && <p>{item.organization}</p>}</div>
      {item.period && <span>{item.period}</span>}
    </article>)}</div>
  </div>;
}

export default function ExperienceQualifications({ experienceItems, qualificationItems }) {
  const experience = parseItems(experienceItems);
  const qualifications = parseItems(qualificationItems);
  if (!experience.length && !qualifications.length) return null;

  return <section className="public-section experience-qualification-section">
    <div className="container-shell">
      <SectionHeading eyebrow="Experience & qualifications" title={<>The experience behind<br />the <em>work.</em></>} />
      <div className="experience-qualification-grid">
        <ItemList title="Experience" items={experience} />
        <ItemList title="Qualifications" items={qualifications} />
      </div>
    </div>
  </section>;
}
