import { useSelector } from "react-redux";
import { ArrowUpRight, Star, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import Hero from "../../components/home/Hero.jsx";
import Button from "../../components/common/Button.jsx";
import SectionHeading from "../../components/common/public/SectionHeading.jsx";
import ProjectCard from "../../components/common/public/ProjectCard.jsx";
import ServiceCard from "../../components/common/public/ServiceCard.jsx";
import ContactCTA from "../../components/common/public/ContactCTA.jsx";
import PublicDataState from "../../components/common/public/PublicDataState.jsx";
import ExperienceQualifications from "../../components/common/public/ExperienceQualifications.jsx";
import SkillsSection from "../../components/common/public/SkillsSection.jsx";
import { selectHomeContent } from "../../store/selectors/site.selectors.js";

export default function HomePage() {
  const data = useSelector(selectHomeContent);
  const { projects, services, testimonials, technologies, skills } = data;

  return <>
    <Hero settings={data.settings} />
    {technologies.length > 0 && <div className="technology-strip"><div className="container-shell"><span>THE TOOLS BEHIND THE CRAFT</span><div>{technologies.map(tech => <span key={tech}>{tech}<i aria-hidden="true">✳</i></span>)}</div></div></div>}
    <section id="selected-work" className="public-section"><div className="container-shell">
      <SectionHeading number="01" eyebrow="Selected work" title={<>Made with purpose.<br />Built to <em>perform.</em></>} description="A closer look at the products, interfaces and systems I bring to life." action={<Button to="/projects" variant="secondary">All projects <ArrowUpRight size={16} /></Button>} />
      <div className="public-project-grid">{projects.map((project, index) => <ProjectCard key={project._id} project={project} index={index} />)}</div>
      <PublicDataState empty={!projects.length}>The next chapter of my work is coming soon. Have an idea? Let’s build it together.</PublicDataState>
    </div></section>
    <SkillsSection skills={skills} eyebrow="My skills" title={<>The tools I know.<br />The craft I <em>bring.</em></>} description="My current strengths across frontend, backend, data and the tools that connect them." />

    <section className="public-section public-services-section"><div className="container-shell">
      <SectionHeading number="02" eyebrow="What I do" title={<>The right thinking.<br />The right <em>build.</em></>} description="One developer. A complete perspective. Everything your next digital product needs to get off the ground." />
      <div className="public-service-grid">{services.map((service, index) => <ServiceCard key={service._id} service={service} index={index} />)}</div>
      <PublicDataState empty={!services.length}>Services are being updated. Get in touch to discuss your project.</PublicDataState>

    </div></section>

    <ExperienceQualifications experienceItems={data.settings?.experienceItems} qualificationItems={data.settings?.qualificationItems} />
    <section className="public-section"><div className="container-shell public-about-teaser"><div><p className="public-eyebrow">03 / A LITTLE ABOUT ME</p><h2>Behind every good product<br />is someone who <em>cares.</em></h2></div><div><p>{data.settings?.aboutBody || "I’m a full-stack developer who cares as much about the details as the big picture. I work directly with businesses to understand their challenges, find the right approach and deliver something useful."}</p><Link to="/about" className="public-text-link">More about my approach <ArrowRight size={17} /></Link></div></div></section>
    {!!testimonials.length && <section className="public-section testimonial-section"><div className="container-shell"><SectionHeading number="04" eyebrow="Kind words" title={<>Good work.<br /><em>Better relationships.</em></>} /><div className="public-testimonial-grid">{testimonials.map(item => <article key={item._id} className="public-quote"><div className="quote-stars" aria-label={`${item.rating} out of 5 stars`}>{Array.from({ length: Math.round(Math.min(5, Math.max(1, item.rating || 5))) }, (_, index) => <Star key={index} size={13} fill="currentColor" />)}</div><blockquote>“{item.content}”</blockquote><div><span className="quote-avatar">{item.name.slice(0, 1)}</span><p><strong>{item.name}</strong><small>{[item.role, item.company].filter(Boolean).join(" · ")}</small></p></div></article>)}</div></div></section>}
    <ContactCTA />
  </>;
}
