import pool from "../config/database.js";

export const createContactService = async ({
  name,
  businessName = "",
  email,
  phone = "",
  projectType = "Website / Web App",
  message,
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `
      INSERT INTO contacts (
        "name", "businessName", "email", "phone", "projectType",
        "message", "createdAt", "updatedAt"
      )
      VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      RETURNING *
      `,
      [
        name,          // $1
        businessName,  // $2
        email,         // $3
        phone,         // $4
        projectType,   // $5
        message,       // $6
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

export const getContactsService = async () => {
  const result = await pool.query('SELECT * FROM contacts ORDER BY "createdAt" DESC, "_id" DESC');
  return result.rows;
};

export const getContactService = async id => {
  const result = await pool.query('SELECT * FROM contacts WHERE "_id" = $1', [id]);
  return result.rows[0] || null;
};

export const updateContactService = async (id, data) => {
  const result = await pool.query(
    `UPDATE contacts
      SET
        "name" = COALESCE($1, "name"),
        "businessName" = COALESCE($2, "businessName"),
        "email" = COALESCE($3, "email"),
        "phone" = COALESCE($4, "phone"),
        "projectType" = COALESCE($5, "projectType"),
        "message" = COALESCE($6, "message"),
        "updatedAt" = CURRENT_TIMESTAMP
      WHERE "_id" = $7
      RETURNING *`,
    [
      data.name ?? null,
      data.businessName ?? null,
      data.email ?? null,
      data.phone ?? null,
      data.projectType ?? null,
      data.message ?? null,
      id,
    ],
  );
  return result.rows[0] || null;
};

export const deleteContactService = async id => {
  const result = await pool.query('DELETE FROM contacts WHERE "_id" = $1 RETURNING *', [id]);
  return result.rows[0] || null;
};
