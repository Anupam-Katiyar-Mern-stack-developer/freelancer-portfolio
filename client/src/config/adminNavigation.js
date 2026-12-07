import { LayoutDashboard, Users, FolderKanban, BriefcaseBusiness, Cpu, Star, CreditCard, Settings, Mail } from "lucide-react";

export const adminNavigation = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/contacts", label: "Contacts", icon: Mail },
  { to: "/admin/leads", label: "Lead finder", icon: Users },
  { to: "/admin/clients", label: "Clients", icon: Users },
  { to: "/admin/payments", label: "Payments", icon: CreditCard },
  { to: "/admin/projects", label: "Projects", icon: FolderKanban },
  { to: "/admin/services", label: "Services", icon: BriefcaseBusiness },
  { to: "/admin/tech-stack", label: "Tech Stack", icon: Cpu },
  { to: "/admin/testimonials", label: "Testimonials", icon: Star },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];
