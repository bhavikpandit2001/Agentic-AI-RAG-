// store-embeddings.js
require('dotenv').config();
const { Pool } = require('pg');
const { generateEmbedding } = require('./services/embeddingService');
const { knowledgeDocs, employees } = require('./sampleData');

function formatKnowledge(doc) {
  return `Title: ${doc.title}\nContent: ${doc.content}`;
}
function formatEmployee(emp) {
  return `
Name: ${emp.name}
Role: ${emp.role}
Department: ${emp.department}
Bio: ${emp.bio}
Salary: ${emp.salary}
`.trim();
}

(async () => {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    await pool.query(`
      CREATE EXTENSION IF NOT EXISTS vector;
      CREATE TABLE IF NOT EXISTS documents (
        id SERIAL PRIMARY KEY,
        content TEXT NOT NULL,
        embedding VECTOR(1024)
      );
    `);
    console.log('✅ Table/documents ready');

    for (const doc of knowledgeDocs) {
      const text = formatKnowledge(doc);
      const embedding = await generateEmbedding(text);
      const embeddingString = `[${embedding.join(',')}]`;
      await pool.query(
        `INSERT INTO documents (content, embedding)
         VALUES ($1, $2::vector)`,
        [text, embeddingString]
      );
      console.log(`🔖 Stored knowledge: "${doc.title}"`);
    }

    for (const emp of employees) {
      const text = formatEmployee(emp);
      const embedding = await generateEmbedding(text);
      const embeddingString = `[${embedding.join(',')}]`;
      await pool.query(
        `INSERT INTO documents (content, embedding)
         VALUES ($1, $2::vector)`,
        [text, embeddingString]
      );
      console.log(`👤 Stored employee: "${emp.name}"`);
    }

    console.log('\n🎉 All documents embedded and stored successfully!');
  } catch (err) {
    console.error('❌ Error:', err);
  } finally {
    await pool.end();
  }
})();