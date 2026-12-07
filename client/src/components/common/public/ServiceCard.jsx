import { ArrowUpRight, Code2, Layers3, Workflow } from "lucide-react";
import { Link } from "react-router-dom";

const icons = [Code2, Layers3, Workflow];
export default function ServiceCard({ service, index = 0 }) {
  const Icon = icons[index % icons.length];
  return <article className="public-service-card">
    <div className="service-card-top"><span>{String(index + 1).padStart(2, "0")}</span><Icon size={25} strokeWidth={1.4} /></div>
    <h3>{service.title}</h3><p>{service.description || service.shortDescription}</p>
    <ul>{(service.features || []).slice(0, 5).map(feature => <li key={feature}>{feature}</li>)}</ul>
    <Link to="/contact">Let’s talk about it <ArrowUpRight size={16} /></Link>
  </article>;
}
