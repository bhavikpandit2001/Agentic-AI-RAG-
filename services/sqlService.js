const { Pool } = require('pg');
const dotenv = require('dotenv');
dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  user: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASSWORD
});

/**
 * Execute a read-only SQL query
 * @param {string} sqlQuery - SQL query string (must be SELECT)
 * @returns {Promise<Array>} Query results
 */
async function executeQuery(sqlQuery) {
  // Basic safety check: ensure it's a SELECT query and doesn't contain unwanted keywords
  const upperQuery = sqlQuery.toUpperCase();
  if (!upperQuery.startsWith('SELECT')) {
    throw new Error('Only SELECT queries are allowed');
  }
  // Optional: check for other keywords if needed
  const forbidden = ['INSERT', 'UPDATE', 'DELETE', 'DROP', 'ALTER', 'CREATE'];
  for (const keyword of forbidden) {
    if (upperQuery.includes(keyword)) {
      throw new Error(`Forbidden keyword ${keyword} in query`);
    }
  }

  const client = await pool.connect();
  try {
    const res = await client.query(sqlQuery);
    return res.rows;
  } finally {
    client.release();
  }
}

/**
 * Get the database schema as a string for prompting
 * @returns {Promise<string>>} Schema description
 */
async function getDatabaseSchema() {
  const client = await pool.connect();
  try {
    // Get all tables and their columns
    const query = `
      SELECT table_name, column_name, data_type
      FROM information_schema.columns
      WHERE table_schema = 'public'
      ORDER BY table_name, ordinal_position;
    `;
    const res = await client.query(query);
    const rows = res.rows;

    // Format schema as a string
    const schemaMap = {};
    for (const row of rows) {
      const { table_name, column_name, data_type } = row;
      if (!schemaMap[table_name]) {
        schemaMap[table_name] = [];
      }
      schemaMap[table_name].push(`${column_name} (${data_type})`);
    }

    let schemaString = '';
    for (const [table, columns] of Object.entries(schemaMap)) {
      schemaString += `Table: ${table}\n`;
      schemaString += `Columns: ${columns.join(', ')}\n\n`;
    }
    return schemaString;
  } finally {
    client.release();
  }
}

module.exports = {
  executeQuery,
  getDatabaseSchema
};