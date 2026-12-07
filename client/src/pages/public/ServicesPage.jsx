import { useSelector } from "react-redux";
import PageBanner from "../../components/common/PageBanner.jsx";
import ServiceCard from "../../components/common/public/ServiceCard.jsx";
import ContactCTA from "../../components/common/public/ContactCTA.jsx";
import { selectPublicServices } from "../../store/selectors/site.selectors.js";
import PublicDataState from "../../components/common/public/PublicDataState.jsx";

export default function ServicesPage() {
  const items = useSelector(selectPublicServices);
  return <>
    <PageBanner eyebrow="WHAT I CAN HELP WITH" title={<>From a good idea<br />to a great <em>experience.</em></>} description="Focused development services, brought together with a clear understanding of your business." />
    <section className="public-section"><div className="container-shell"><div className="public-service-grid">{items.map((service, index) => <ServiceCard key={service._id} service={service} index={index} />)}</div><PublicDataState empty={!items.length}>Services are being updated. Get in touch to discuss your project.</PublicDataState></div></section>
    <ContactCTA />
  </>;
}
