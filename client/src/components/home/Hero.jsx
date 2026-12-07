import { ArrowUpRight, ArrowDown, MoveUpRight } from "lucide-react";
import Button from "../common/Button.jsx";
import Portrait from "../common/public/Portrait.jsx";
import { portfolio } from "../../config/portfolio.js";

export default function Hero({ settings = {} }) {
  const titleWords = settings.heroTitle?.trim().split(/\s+/) || [];
  return <section className="public-hero"><div className="container-shell hero-grid">
    <div className="hero-copy"><div className="hero-availability"><span />{settings.availabilityText || "Available for selected freelance projects"}</div>
      <p className="hero-intro">Hello, I’m {portfolio.name.split(" ")[0]} <span aria-hidden="true">↗</span></p>
      <h1>{titleWords.length ? <>{titleWords.slice(0, -2).join(" ")}{titleWords.length > 2 ? " " : ""}<em>{titleWords.slice(-2).join(" ")}</em></> : <>Thoughtful code.<br />Beautiful <em>experiences.</em></>}</h1>
      <p className="hero-description">{settings.heroSubtitle || "I turn ambitious ideas into websites, applications and systems that feel effortless. From the first sketch to the final line of code."}</p>
      <div className="hero-actions"><Button to="/contact">Let’s build something <ArrowUpRight size={19} /></Button><Button to="/projects" variant="ghost">Explore my work <MoveUpRight size={17} /></Button>{settings.resumeUrl && <Button href={settings.resumeUrl} variant="secondary">View résumé <ArrowUpRight size={16} /></Button>}</div>
      <div className="hero-details"><span>{portfolio.role}</span><i /><span>Based in {settings.location || "India"}</span></div>
    </div>
    <Portrait imageUrl={settings.profileImageUrl} />
  </div><div className="container-shell hero-bottom"><a href="#selected-work"><ArrowDown size={15} />A little further, a lot to discover</a><span>IDEAS → DESIGN → DEVELOPMENT</span></div></section>;
}
