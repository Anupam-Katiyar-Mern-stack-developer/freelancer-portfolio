import pool from "../config/database.js";

export const createProjectService = async ({
  title,
  slug,
  category = "Full Stack",
  summary,
  description = "",
  problem = "",
  solution = "",
  features = [],
  techStack = [],
  coverImage = "",
  coverImageKey = "",
  liveUrl = "",
  repoUrl = "",
  featured = false,
  published = true,
  sortOrder = 0,
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `
      INSERT INTO projects (
        "title",
        "slug",
        "category",
        "summary",
        "description",
        "problem",
        "solution",
        "features",
        "techStack",
        "coverImage",
        "coverImageKey",
        "liveUrl",
        "repoUrl",
        "featured",
        "published",
        "sortOrder",
        "createdAt",
        "updatedAt"
      )
      VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8,
        $9, $10, $11, $12, $13, $14, $15, $16,
        CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
      )
      RETURNING *
      `,
      [
        title,                          // $1
        slug,                           // $2
        category,                       // $3
        summary,                        // $4
        description,                    // $5
        problem,                        // $6
        solution,                       // $7
        features,                       // $8
        techStack,                      // $9
        coverImage,                     // $10
        coverImageKey,                  // $11
        liveUrl,                        // $12
        repoUrl,                        // $13
        featured,                       // $14
        published,                      // $15
        sortOrder,                      // $16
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

export const getProjectsService = async () => {
  const result = await pool.query('SELECT * FROM projects ORDER BY "sortOrder" ASC, "createdAt" DESC, "_id" DESC');
  return result.rows;
};

export const getProjectService = async id => {
  const result = await pool.query('SELECT * FROM projects WHERE "_id" = $1', [id]);
  return result.rows[0] || null;
};

export const updateProjectService = async (id, data) => {
  const result = await pool.query(
    `UPDATE projects
      SET
        "title" = COALESCE($1, "title"),
        "slug" = COALESCE($2, "slug"),
        "category" = COALESCE($3, "category"),
        "summary" = COALESCE($4, "summary"),
        "description" = COALESCE($5, "description"),
        "problem" = COALESCE($6, "problem"),
        "solution" = COALESCE($7, "solution"),
        "features" = COALESCE($8, "features"),
        "techStack" = COALESCE($9, "techStack"),
        "coverImage" = COALESCE($10, "coverImage"),
        "coverImageKey" = COALESCE($11, "coverImageKey"),
        "liveUrl" = COALESCE($12, "liveUrl"),
        "repoUrl" = COALESCE($13, "repoUrl"),
        "featured" = COALESCE($14, "featured"),
        "published" = COALESCE($15, "published"),
        "sortOrder" = COALESCE($16, "sortOrder"),
        "updatedAt" = CURRENT_TIMESTAMP
      WHERE "_id" = $17
      RETURNING *`,
    [
      data.title ?? null,
      data.slug ?? null,
      data.category ?? null,
      data.summary ?? null,
      data.description ?? null,
      data.problem ?? null,
      data.solution ?? null,
      data.features ?? null,
      data.techStack ?? null,
      data.coverImage ?? null,
      data.coverImageKey ?? null,
      data.liveUrl ?? null,
      data.repoUrl ?? null,
      data.featured ?? null,
      data.published ?? null,
      data.sortOrder ?? null,
      id,
    ],
  );
  return result.rows[0] || null;
};

export const deleteProjectService = async id => {
  const result = await pool.query('DELETE FROM projects WHERE "_id" = $1 RETURNING *', [id]);
  return result.rows[0] || null;
};
