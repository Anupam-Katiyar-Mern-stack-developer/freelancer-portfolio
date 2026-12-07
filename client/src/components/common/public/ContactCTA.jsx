import { ArrowUpRight } from "lucide-react";
import Button from "../Button.jsx";

export default function ContactCTA() {
  return <section className="public-cta"><div className="container-shell"><p className="public-eyebrow">A good idea deserves a great build.</p><div className="public-cta-row"><h2>Have something<br />in <em>mind?</em></h2><div><p>Let’s turn the thing you’ve been thinking about into something people can use.</p><Button to="/contact">Tell me about your project <ArrowUpRight size={19} /></Button></div></div></div></section>;
}
