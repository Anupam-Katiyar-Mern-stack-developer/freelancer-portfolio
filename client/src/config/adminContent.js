export const contentConfigs = {
  contacts: {
    title: "Contacts", singular: "contact", description: "Review and manage enquiries submitted through your contact form.",
    fields: [
      { name: "name", label: "Contact name", required: true },
      { name: "email", label: "Email address", type: "email", required: true },
      { name: "businessName", label: "Business / brand" },
      { name: "phone", label: "Phone", type: "tel" },
      { name: "projectType", label: "Project type", defaultValue: "Website / Web App" },
      { name: "message", label: "Message", type: "textarea", required: true },
    ],
  },
  projects: {
    title: "Projects", singular: "project", description: "Manage the work featured in your public portfolio.",
    fields: [
      { name: "title", label: "Project title", required: true },
      { name: "slug", label: "URL slug", hint: "Leave blank to generate from the title." },
      { name: "category", label: "Category", defaultValue: "Full Stack" },
      { name: "summary", label: "Short summary", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "problem", label: "Problem", type: "textarea" },
      { name: "solution", label: "Solution", type: "textarea" },
      { name: "features", label: "Features", type: "list" },
      { name: "techStack", label: "Tech stack", type: "list" },
      { name: "coverImage", label: "Cover image URL", type: "url" },
      { name: "liveUrl", label: "Live URL", type: "url" },
      { name: "repoUrl", label: "Repository URL", type: "url" },
      { name: "sortOrder", label: "Sort order", type: "number" },
      { name: "featured", label: "Featured", type: "checkbox", defaultValue: false },
      { name: "published", label: "Published", type: "checkbox", defaultValue: true },
    ],
  },
  services: {
    title: "Services", singular: "service", description: "Describe the services clients can hire you for.",
    fields: [
      { name: "title", label: "Service title", required: true },
      { name: "slug", label: "URL slug", hint: "Leave blank to generate from the title." },
      { name: "shortDescription", label: "Short description", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "features", label: "Features", type: "list" },
      { name: "icon", label: "Lucide icon name", defaultValue: "Code2" },
      { name: "sortOrder", label: "Sort order", type: "number" },
      { name: "featured", label: "Featured", type: "checkbox", defaultValue: true },
      { name: "published", label: "Published", type: "checkbox", defaultValue: true },
    ],
  },
  skills: {
    title: "Tech Stack", singular: "skill", description: "Organize the technologies shown on your public website.",
    fields: [
      { name: "name", label: "Technology name", required: true },
      { name: "category", label: "Category", defaultValue: "Development" },
      { name: "level", label: "Level", defaultValue: "Production" },
      { name: "iconUrl", label: "Icon URL", type: "url" },
      { name: "sortOrder", label: "Sort order", type: "number" },
      { name: "published", label: "Published", type: "checkbox", defaultValue: true },
    ],
  },
  testimonials: {
    title: "Testimonials", singular: "testimonial", description: "Manage client feedback and choose which reviews appear publicly.",
    fields: [
      { name: "name", label: "Client name", required: true },
      { name: "company", label: "Company" },
      { name: "role", label: "Role" },
      { name: "projectTitle", label: "Project title" },
      { name: "rating", label: "Rating", type: "number", min: 1, max: 5, defaultValue: 5 },
      { name: "content", label: "Testimonial", type: "textarea", required: true },
      { name: "approved", label: "Approved for public display", type: "checkbox", defaultValue: false },
      { name: "featured", label: "Featured", type: "checkbox", defaultValue: false },
    ],
  },
};

export function createEmptyForm(config) {
  return Object.fromEntries(config.fields.map(field => [field.name, field.defaultValue ?? (field.type === "checkbox" ? false : field.type === "number" ? 0 : "")]));
}

export const settingsFields = [
  { name: "profileImageUrl", label: "Profile photo URL", type: "url", hint: "Direct image URL for your homepage hero and About page." },
  { name: "brandName", label: "Brand name" },
  { name: "tagline", label: "Tagline" },
  { name: "heroEyebrow", label: "Hero eyebrow" },
  { name: "heroTitle", label: "Hero title", type: "textarea" },
  { name: "heroSubtitle", label: "Hero subtitle", type: "textarea" },
  { name: "aboutTitle", label: "About title", type: "textarea" },
  { name: "aboutBody", label: "About body", type: "textarea" },
  { name: "experienceItems", label: "Experience", type: "textarea", hint: "One item per line. Format: Role | Company | period." },
  { name: "qualificationItems", label: "Qualifications", type: "textarea", hint: "One item per line. Format: Qualification | Institution | year." },
  { name: "email", label: "Public email", type: "email" },
  { name: "phone", label: "Phone", type: "tel" },
  { name: "location", label: "Location" },
  { name: "github", label: "GitHub URL", type: "url" },
  { name: "linkedin", label: "LinkedIn URL", type: "url" },
  { name: "resumeUrl", label: "Resume / CV", type: "url", hint: "Upload a PDF, DOC or DOCX file, or paste a public resume link." },
  { name: "availabilityText", label: "Availability message" },
];
