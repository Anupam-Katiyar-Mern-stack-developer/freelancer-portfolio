import pool from "../config/database.js";

export const siteData = async () => {
  const [settings, projects, services, skills, testimonials] = await Promise.all([
    pool.query('SELECT * FROM site_settings WHERE "key" = $1', ["main"]),
    pool.query('SELECT * FROM projects WHERE published = TRUE ORDER BY featured DESC, "sortOrder", "createdAt" DESC'),
    pool.query('SELECT * FROM services WHERE published = TRUE ORDER BY "sortOrder", "createdAt" DESC'),
    pool.query('SELECT * FROM tech_skills WHERE published = TRUE ORDER BY category, "sortOrder", name'),
    pool.query('SELECT * FROM testimonials WHERE approved = TRUE ORDER BY featured DESC, "createdAt" DESC'),
  ]);
  return { status: 200, body: { settings: settings.rows[0] || null, projects: projects.rows, services: services.rows, skills: skills.rows, testimonials: testimonials.rows } };
};

export const projectBySlug = async ({ params }) => {
  const result = await pool.query('SELECT * FROM projects WHERE slug = $1 AND published = TRUE', [params.slug]);
  if (!result.rowCount) return { status: 404, body: { message: "Project not found" } };
  return { status: 200, body: { project: result.rows[0] } };
};
