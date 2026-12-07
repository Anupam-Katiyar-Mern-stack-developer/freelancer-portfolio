import pool from "../config/database.js";

export const getDashboardService = async ({ months = 6 } = {}) => {
  const [summary, trend, pipeline, content, enquiries] = await Promise.all([
    pool.query(`SELECT
      (SELECT count(*)::int FROM contacts) AS enquiries,
      (SELECT count(*)::int FROM clients) AS clients,
      (SELECT count(*)::int FROM clients WHERE status = 'active') AS "activeClients",
      (SELECT COALESCE(sum(amount), 0)::float8 FROM payments WHERE status = 'paid') AS revenue,
      (SELECT count(*)::int FROM projects WHERE published = TRUE) AS "publishedProjects",
      (SELECT count(*)::int FROM testimonials WHERE approved = FALSE) AS "pendingTestimonials"`),
    pool.query(`WITH months AS (
      SELECT generate_series(
        date_trunc('month', CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata') - ($1::int - 1) * interval '1 month',
        date_trunc('month', CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata'), interval '1 month'
      ) AS month
    ), revenue AS (
      SELECT date_trunc('month', COALESCE("verifiedAt", "createdAt") AT TIME ZONE 'Asia/Kolkata') AS month,
        sum(amount)::float8 AS total FROM payments WHERE status = 'paid' GROUP BY 1
    ), enquiries AS (
      SELECT date_trunc('month', "createdAt" AT TIME ZONE 'Asia/Kolkata') AS month,
        count(*)::int AS total FROM contacts GROUP BY 1
    ) SELECT to_char(m.month, 'YYYY-MM') AS key, to_char(m.month, 'Mon') AS label,
      COALESCE(r.total, 0)::float8 AS revenue, COALESCE(e.total, 0)::int AS enquiries
    FROM months m LEFT JOIN revenue r USING(month) LEFT JOIN enquiries e USING(month) ORDER BY m.month`, [months]),
    pool.query('SELECT status, count(*)::int AS count FROM clients GROUP BY status ORDER BY count(*) DESC, status'),
    pool.query(`SELECT 'Projects' AS label, count(*)::int AS total, count(*) FILTER(WHERE published = TRUE)::int AS published FROM projects
      UNION ALL SELECT 'Services', count(*)::int, count(*) FILTER(WHERE published = TRUE)::int FROM services
      UNION ALL SELECT 'Skills', count(*)::int, count(*) FILTER(WHERE published = TRUE)::int FROM tech_skills
      UNION ALL SELECT 'Testimonials', count(*)::int, count(*) FILTER(WHERE approved = TRUE)::int FROM testimonials`),
    pool.query('SELECT "_id", name, email, "businessName", "projectType", "createdAt" FROM contacts ORDER BY "createdAt" DESC, "_id" DESC LIMIT 5'),
  ]);

  return { stats: summary.rows[0], trend: trend.rows, pipeline: pipeline.rows, content: content.rows, enquiries: enquiries.rows };
};
