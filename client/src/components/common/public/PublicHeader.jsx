import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Button from "../Button.jsx";

export const publicNavigation = [["/", "Home"], ["/about", "About"], ["/services", "Services"], ["/projects", "Work"], ["/tech-stack", "Stack"], ["/contact", "Contact"]];

export default function PublicHeader({ brandName }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => { setOpen(false); }, [location.pathname]);
  return <header className="public-header"><div className="container-shell public-nav-row">
    <NavLink to="/" className="public-brand" aria-label={`${brandName || "Anukode Studio"} home`}><span className="brand-symbol">a<span>.</span></span><span>{brandName || "Anukode Studio"}<small>INDEPENDENT DEVELOPMENT STUDIO</small></span></NavLink>
    <nav aria-label="Main navigation" className="public-desktop-nav">{publicNavigation.map(([to, label]) => <NavLink to={to} key={to} end={to === "/"}>{label}</NavLink>)}</nav>
    <div className="public-nav-cta"><Button to="/contact">Let’s talk <ArrowUpRight size={16} /></Button></div>
    <button type="button" onClick={() => setOpen(value => !value)} aria-expanded={open} aria-controls="public-mobile-menu" aria-label={open ? "Close navigation" : "Open navigation"} className="public-menu-toggle">{open ? <X /> : <Menu />}</button>
  </div>{open && <nav id="public-mobile-menu" aria-label="Mobile navigation" className="public-mobile-nav container-shell">{publicNavigation.map(([to, label]) => <NavLink to={to} key={to} end={to === "/"}>{label}<ArrowUpRight size={16} /></NavLink>)}</nav>}</header>;
}
