import { useState } from "react";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { selectPublicSettings } from "../../store/selectors/site.selectors.js";
import { ArrowUpRight, Github, Linkedin, Phone } from "lucide-react";
import PageBanner from "../../components/common/PageBanner.jsx";
import Button from "../../components/common/Button.jsx";
import PublicField from "../../components/common/public/PublicField.jsx";
import useReduxAction from "../../hooks/useReduxAction.js";
import { submitContact } from "../../store/thunks/contact.thunks.js";

export default function ContactPage() {
  const settings = useSelector(selectPublicSettings);
  const action = useReduxAction("contact", submitContact);
  const [reference, setReference] = useState("");
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  async function submit(data) {
    setReference("");
    const result = await action.execute(data);
    if (result.ok) { setReference(result.data.projectRef); reset(); }
  }

  return <>
    <PageBanner eyebrow="LET’S START A CONVERSATION" title={<>Something in mind?<br />Let’s <em>make it happen.</em></>} description="A new product, a better website or a problem you haven’t quite figured out. I’d love to hear about it." />
    <section className="public-section"><div className="container-shell public-contact-grid">
      <div className="public-contact-info"><h2>Every great project<br />starts with hello.</h2><p>Tell me a little about what you’re working on. We’ll start with a conversation about your goals, timeline and what a good outcome looks like.</p><p>No commitments. No payment to start a conversation.</p><div className="public-contact-details">{settings.email && <div><small>EMAIL ME</small><a href={`mailto:${settings.email}`}>{settings.email} ↗</a></div>}{settings.phone && <div><small>CALL ME</small><a href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}><Phone size={14} aria-hidden="true" /> {settings.phone}</a></div>}<div><small>BASED IN</small><p>{settings.location || "India"} · Available for remote work</p></div>{(settings.github || settings.linkedin) && <div><small>FIND ME ONLINE</small><div className="contact-social-links">{settings.github && <a href={settings.github} target="_blank" rel="noreferrer" aria-label="GitHub profile"><Github size={19} /><span>GitHub</span><ArrowUpRight size={13} /></a>}{settings.linkedin && <a href={settings.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn profile"><Linkedin size={19} /><span>LinkedIn</span><ArrowUpRight size={13} /></a>}</div></div>}</div></div>
      <form onSubmit={handleSubmit(submit)} className="public-contact-form">
        <PublicField label="Your name" autoComplete="name" required {...register("name", { required: "Please enter your name", validate: value => !!value.trim() || "Please enter your name" })} error={errors.name?.message} disabled={action.loading} />
        <PublicField label="Email address" type="email" autoComplete="email" required {...register("email", { required: "Please enter your email" })} error={errors.email?.message} disabled={action.loading} />
        <PublicField label="Business / brand" autoComplete="organization" {...register("businessName")} disabled={action.loading} />
        <PublicField label="Phone (optional)" type="tel" autoComplete="tel" {...register("phone")} disabled={action.loading} />
        <PublicField label="What are you looking to build?" as="select" fullWidth {...register("projectType")} disabled={action.loading}>{["Website / Web App", "Ecommerce / Marketplace", "Admin / CRM", "Backend / API", "Other"].map(type => <option key={type}>{type}</option>)}</PublicField>
        <PublicField label="Tell me about your idea" as="textarea" fullWidth required {...register("message", { required: "Please share a little about your project", validate: value => !!value.trim() || "Please enter a message" })} error={errors.message?.message} placeholder="The idea, the challenge, the big picture…" disabled={action.loading} />
        {action.error && <p role="alert" className="public-form-message is-error public-field-full">{action.error}</p>}
        {reference && <p role="status" className="public-form-message public-field-full">Thanks for reaching out. Your enquiry is received. Reference: {reference}</p>}
        <div className="public-field-full"><Button type="submit" disabled={action.loading}>{action.loading ? "Sending your enquiry…" : "Send your enquiry"}<ArrowUpRight size={17} /></Button></div>
      </form>
    </div></section>
  </>;
}
