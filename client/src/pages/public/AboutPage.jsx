import { useSelector } from "react-redux";
import { selectPublicSettings, selectPublicSkills } from "../../store/selectors/site.selectors.js";
import { ArrowUpRight } from "lucide-react";
import PageBanner from "../../components/common/PageBanner.jsx";
import Portrait from "../../components/common/public/Portrait.jsx";
import SectionHeading from "../../components/common/public/SectionHeading.jsx";
import ContactCTA from "../../components/common/public/ContactCTA.jsx";
import ExperienceQualifications from "../../components/common/public/ExperienceQualifications.jsx";
import SkillsSection from "../../components/common/public/SkillsSection.jsx";

const values = ["Clear scope before the first line of code.", "Thoughtful interfaces and reusable architecture.", "Regular demos and honest communication.", "A considered handover, so you can move forward."];
const process = [
  ["01", "Understand the real problem", "We start with a conversation. Your goals, your users and the details that make your business different."],
  ["02", "Make something that fits", "Design and development move together, with clear milestones and room for meaningful feedback."],
  ["03", "Launch with confidence", "Testing, deployment and handover make the final product ready for the people who will use it."],
];

export default function AboutPage() {
  const settings = useSelector(selectPublicSettings);
  const skills = useSelector(selectPublicSkills);
  return <>
    <PageBanner eyebrow="THE PERSON BEHIND THE CODE" title={<>A curious mind.<br />A thoughtful <em>builder.</em></>} description="I believe good software should be useful, understandable and a pleasure to use." />
    <section className="public-section"><div className="container-shell public-about-grid"><Portrait imageUrl={settings.profileImageUrl} compact /><div><SectionHeading eyebrow="A LITTLE ABOUT ME" title={settings.aboutTitle || <>Craft meets <em>code.</em></>} /><p className="public-prose">{settings.aboutBody || "I’m an independent full-stack developer, working with businesses to turn ideas into reliable digital products. I care about the complete picture: how something looks, how it works and how it will grow."}</p><ul className="public-values">{values.map(value => <li key={value}><ArrowUpRight size={16} /><span>{value}</span></li>)}</ul></div></div></section>
    <ExperienceQualifications experienceItems={settings.experienceItems} qualificationItems={settings.qualificationItems} />
    <SkillsSection skills={skills} eyebrow="Skills & tools" title={<>The skills behind<br />the <em>work.</em></>} description="The technologies I work with, grouped by discipline and proficiency." />
    <section className="public-section public-services-section"><div className="container-shell"><SectionHeading eyebrow="THE WAY I WORK" title={<>Good outcomes start<br />with a good <em>process.</em></>} /><div className="public-process">{process.map(([number, title, text]) => <div key={number}><span>{number}</span><h3>{title}</h3><p>{text}</p></div>)}</div></div></section>
    <ContactCTA />
  </>;
}
