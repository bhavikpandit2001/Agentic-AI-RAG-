require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

(async () => {
  try {
    const res = await pool.query('SELECT NOW()');
    console.log('Connected at:', res.rows[0].now);

    const tableExists = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_name = 'documents'
      );
    `);
    console.log('Table exists:', tableExists.rows[0].exists);

    if (tableExists.rows[0].exists) {
      const count = await pool.query('SELECT COUNT(*) FROM documents');
      console.log('Row count:', count.rows[0].count);

      const sample = await pool.query('SELECT id, LEFT(content, 100) as content_preview, embedding FROM documents LIMIT 2');
      console.log('Sample rows:', sample.rows);

      // Check the type and length of the first embedding
      const embeddingCheck = await pool.query(`
        SELECT
          pg_typeof(embedding) as type,
          vector_dims(embedding) as dimensions,
          vector_to_array(embedding)[1:5] as first_five_elements
        FROM documents
        LIMIT 1
      `);
      console.log('Embedding info:', embeddingCheck.rows[0]);
    }
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await pool.end();
  }
})();