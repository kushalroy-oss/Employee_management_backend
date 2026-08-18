import pool from '../../config/database.js'; 

export const getAllDepartments = async () => {
  const result = await pool.query(`
    SELECT 
      d.id,
      d.name,
      d.manager_id,
      d.created_at,
      d.updated_at
    FROM departments d
    LEFT JOIN employees e ON d.manager_id = e.id
    ORDER BY d.id ASC
  `);
  return result.rows;
};