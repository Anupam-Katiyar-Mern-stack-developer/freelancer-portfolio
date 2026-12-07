import pool from "../config/database.js";

export const createTestimonialService = async ({
  clientId = null,
  name,
  company = "",
  role = "",
  projectTitle = "",
  rating = 5,
  content,
  approved = false,
  featured = false,
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `
      INSERT INTO testimonials (
        "clientId", "name", "company", "role", "projectTitle",
        "rating", "content", "approved", "featured", "createdAt", "updatedAt"
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      RETURNING *
      `,
      [
        clientId,      // $1
        name,          // $2
        company,       // $3
        role,          // $4
        projectTitle,  // $5
        rating,        // $6
        content,       // $7
        approved,      // $8
        featured,      // $9
      ],
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const getTestimonialsService = async () => {
  const result = await pool.query('SELECT * FROM testimonials ORDER BY "createdAt" DESC, "_id" DESC');
  return result.rows;
};

export const getTestimonialService = async id => {
  const result = await pool.query('SELECT * FROM testimonials WHERE "_id" = $1', [id]);
  return result.rows[0] || null;
};

export const updateTestimonialService = async (id, data) => {
  const result = await pool.query(
    `UPDATE testimonials
      SET
        "clientId" = CASE WHEN $11 THEN $1::integer ELSE "clientId" END,
        "name" = COALESCE($2, "name"),
        "company" = COALESCE($3, "company"),
        "role" = COALESCE($4, "role"),
        "projectTitle" = COALESCE($5, "projectTitle"),
        "rating" = COALESCE($6, "rating"),
        "content" = COALESCE($7, "content"),
        "approved" = COALESCE($8, "approved"),
        "featured" = COALESCE($9, "featured"),
        "updatedAt" = CURRENT_TIMESTAMP
      WHERE "_id" = $10
      RETURNING *`,
    [
      data.clientId ?? null,
      data.name ?? null,
      data.company ?? null,
      data.role ?? null,
      data.projectTitle ?? null,
      data.rating ?? null,
      data.content ?? null,
      data.approved ?? null,
      data.featured ?? null,
      id,
      Object.hasOwn(data, "clientId"),
    ],
  );
  return result.rows[0] || null;
};

export const deleteTestimonialService = async id => {
  const result = await pool.query('DELETE FROM testimonials WHERE "_id" = $1 RETURNING *', [id]);
  return result.rows[0] || null;
};
