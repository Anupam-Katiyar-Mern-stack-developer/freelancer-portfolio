import pool from "../config/database.js";

export const createSkillService = async ({
  name,
  category = "Development",
  level = "Production",
  iconUrl = "",
  sortOrder = 0,
  published = true,
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `
      INSERT INTO tech_skills (
        "name", "category", "level", "iconUrl",
        "sortOrder", "published", "createdAt", "updatedAt"
      )
      VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      RETURNING *
      `,
      [
        name,                          // $1
        category,                      // $2
        level,                         // $3
        iconUrl,                       // $4
        sortOrder,                     // $5
        published,                     // $6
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

export const getSkillsService = async () => {
  const result = await pool.query('SELECT * FROM tech_skills ORDER BY "sortOrder" ASC, "createdAt" DESC, "_id" DESC');
  return result.rows;
};

export const getSkillService = async id => {
  const result = await pool.query('SELECT * FROM tech_skills WHERE "_id" = $1', [id]);
  return result.rows[0] || null;
};

export const updateSkillService = async (id, data) => {
  const result = await pool.query(
    `UPDATE tech_skills
      SET
        "name" = COALESCE($1, "name"),
        "category" = COALESCE($2, "category"),
        "level" = COALESCE($3, "level"),
        "iconUrl" = COALESCE($4, "iconUrl"),
        "sortOrder" = COALESCE($5, "sortOrder"),
        "published" = COALESCE($6, "published"),
        "updatedAt" = CURRENT_TIMESTAMP
      WHERE "_id" = $7
      RETURNING *`,
    [
      data.name ?? null,
      data.category ?? null,
      data.level ?? null,
      data.iconUrl ?? null,
      data.sortOrder ?? null,
      data.published ?? null,
      id,
    ],
  );
  return result.rows[0] || null;
};

export const deleteSkillService = async id => {
  const result = await pool.query('DELETE FROM tech_skills WHERE "_id" = $1 RETURNING *', [id]);
  return result.rows[0] || null;
};
