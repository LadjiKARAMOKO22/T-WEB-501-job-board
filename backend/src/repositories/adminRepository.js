const db = require("../config/db");

async function findOffersWithApplications() {
  const [rows] = await db.query(`
    SELECT
      o.id,
      o.title,
      o.description,
      o.city,
      o.contract_type,
      o.salary_min,
      o.salary_max,
      o.working_time,
      o.isAvailable,
      o.create_at AS created_at,
      s.name AS company_name,
      owner.id AS owner_id,
      owner.firstname AS owner_firstname,
      owner.lastname AS owner_lastname,
      owner.email AS owner_email,
      a.id AS application_id,
      a.user_id AS applicant_user_id,
      a.firstname AS applicant_firstname,
      a.lastname AS applicant_lastname,
      a.email AS applicant_email,
      a.phone AS applicant_phone,
      a.message AS application_message,
      a.status AS application_status,
      a.created_at AS application_created_at
    FROM offer o
    JOIN structure s ON s.id = o.structure_id
    JOIN User owner ON owner.id = o.owner_id
    LEFT JOIN application a ON a.offer_id = o.id
    ORDER BY o.create_at DESC, a.created_at DESC
  `);

  return rows;
}

module.exports = {
  findOffersWithApplications,
};
