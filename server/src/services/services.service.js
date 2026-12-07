import pool from "../config/database.js";

export const createServiceService = async ({
  title,
  slug,
  shortDescription,
  description = "",
  features = [],
  icon = "Code2",
  featured = true,
  published = true,
  sortOrder = 0,
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `
      INSERT INTO services (
        "title", "slug", "shortDescription", "description", "features",
        "icon", "featured", "published", "sortOrder", "createdAt", "updatedAt"
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      RETURNING *
      `,
      [
        title,             // $1
        slug,              // $2
        shortDescription,  // $3
        description,       // $4
        features,          // $5
        icon,              // $6
        featured,          // $7
        published,         // $8
        sortOrder,         // $9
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

export const getServicesService = async () => {
  const result = await pool.query('SELECT * FROM services ORDER BY "sortOrder" ASC, "createdAt" DESC, "_id" DESC');
  return result.rows;
};

export const getServiceService = async id => {
  const result = await pool.query('SELECT * FROM services WHERE "_id" = $1', [id]);
  return result.rows[0] || null;
};

export const updateServiceService = async (id, data) => {
  const result = await pool.query(
    `UPDATE services
      SET
        "title" = COALESCE($1, "title"),
        "slug" = COALESCE($2, "slug"),
        "shortDescription" = COALESCE($3, "shortDescription"),
        "description" = COALESCE($4, "description"),
        "features" = COALESCE($5, "features"),
        "icon" = COALESCE($6, "icon"),
        "featured" = COALESCE($7, "featured"),
        "published" = COALESCE($8, "published"),
        "sortOrder" = COALESCE($9, "sortOrder"),
        "updatedAt" = CURRENT_TIMESTAMP
      WHERE "_id" = $10
      RETURNING *`,
    [
      data.title ?? null,
      data.slug ?? null,
      data.shortDescription ?? null,
      data.description ?? null,
      data.features ?? null,
      data.icon ?? null,
      data.featured ?? null,
      data.published ?? null,
      data.sortOrder ?? null,
      id,
    ],
  );
  return result.rows[0] || null;
};

export const deleteServiceService = async id => {
  const result = await pool.query('DELETE FROM services WHERE "_id" = $1 RETURNING *', [id]);
  return result.rows[0] || null;
};
