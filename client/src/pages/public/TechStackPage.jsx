import { useSelector } from "react-redux";
import { selectPublicSkills, selectGroupedPublicSkills } from "../../store/selectors/site.selectors.js";
import PageBanner from "../../components/common/PageBanner.jsx";
import ContactCTA from "../../components/common/public/ContactCTA.jsx";
import PublicDataState from "../../components/common/public/PublicDataState.jsx";

export default function TechStackPage() {
  const skills = useSelector(selectPublicSkills);
  const groups = useSelector(selectGroupedPublicSkills);
  return <>
    <PageBanner eyebrow="TOOLS OF THE TRADE" title={<>A practical stack.<br />Endless <em>possibilities.</em></>} description="The right tools make a difference. I choose technologies around the product, the people and the work ahead." />
    <section className="public-section"><div className="container-shell"><div className="public-stack-grid">{Object.entries(groups).map(([category, items]) => <section className="public-stack-card" key={category}><p className="public-eyebrow">THE TOOLKIT</p><h2>{category}</h2><div className="public-stack-list">{items.map(skill => <span key={skill._id}>{skill.name}</span>)}</div></section>)}</div><PublicDataState empty={!skills.length}>My toolkit is being updated. Let’s talk about the right approach for your project.</PublicDataState></div></section>
    <ContactCTA />
  </>;
}
