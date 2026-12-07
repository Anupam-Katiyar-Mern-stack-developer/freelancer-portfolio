import pool from "../config/database.js";

export const getSettingService = async () => {
  const result = await pool.query('SELECT * FROM site_settings WHERE "key" = $1', ["main"]);
  return result.rows[0] || null;
};

export const deleteSettingService = async () => {
  const result = await pool.query('DELETE FROM site_settings WHERE "key" = $1 RETURNING *', ["main"]);
  return result.rows[0] || null;
};

export const settingService = async ({
  profileImageUrl,
  brandName,
  tagline,
  heroEyebrow,
  heroTitle,
  heroSubtitle,
  aboutTitle,
  aboutBody,
  experienceItems,
  qualificationItems,
  email,
  phone,
  location,
  github,
  linkedin,
  resumeUrl,
  availabilityText,
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Pehli baar settings ko table ke default values ke saath create karo.
    await client.query(
      `
      INSERT INTO site_settings (
        "key", "createdAt", "updatedAt"
      )
      VALUES ($1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      ON CONFLICT ("key") DO NOTHING
      `,
      ["main"],
    );

    // Controller se aaye fields save karo; baaki existing values rahengi.
    const result = await client.query(
      `
      UPDATE site_settings
      SET
        "profileImageUrl" = COALESCE($18, "profileImageUrl"),
        "brandName" = COALESCE($1, "brandName"),
        "tagline" = COALESCE($2, "tagline"),
        "heroEyebrow" = COALESCE($3, "heroEyebrow"),
        "heroTitle" = COALESCE($4, "heroTitle"),
        "heroSubtitle" = COALESCE($5, "heroSubtitle"),
        "aboutTitle" = COALESCE($6, "aboutTitle"),
        "aboutBody" = COALESCE($7, "aboutBody"),
        "email" = COALESCE($8, "email"),
        "phone" = COALESCE($9, "phone"),
        "location" = COALESCE($10, "location"),
        "github" = COALESCE($11, "github"),
        "linkedin" = COALESCE($12, "linkedin"),
        "resumeUrl" = COALESCE($13, "resumeUrl"),
        "availabilityText" = COALESCE($14, "availabilityText"),
        "experienceItems" = COALESCE($16, "experienceItems"),
        "qualificationItems" = COALESCE($17, "qualificationItems"),
        "updatedAt" = CURRENT_TIMESTAMP
      WHERE "key" = $15
      RETURNING *
      `,
      [
        brandName ?? null,         // $1
        tagline ?? null,           // $2
        heroEyebrow ?? null,       // $3
        heroTitle ?? null,         // $4
        heroSubtitle ?? null,      // $5
        aboutTitle ?? null,        // $6
        aboutBody ?? null,         // $7
        email ?? null,             // $8
        phone ?? null,             // $9
        location ?? null,          // $10
        github ?? null,            // $11
        linkedin ?? null,          // $12
        resumeUrl ?? null,         // $13
        availabilityText ?? null,  // $14
        "main",                   // $15
        experienceItems ?? null,   // $16
        qualificationItems ?? null, // $17
        profileImageUrl ?? null,   // $18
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
