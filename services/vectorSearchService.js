const { Pool } = require('pg');
const dotenv = require('dotenv');
dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

console.log('Database connection pool created with config:', {
  connectionString: process.env.DATABASE_URL
});

/**
 * Search for similar documents using vector similarity
 * @param {number[]} queryEmbedding - Embedding vector of the query
 * @param {number} limit - Number of results to return
 * @returns {Promise<Array>} Array of document objects with content and similarity
 */
async function search(queryEmbedding, limit = 5) {
  const client = await pool.connect();
  try {
    // Convert the embedding array to a string format expected by pgvector: '[0.1,0.2,...]'
    const embeddingString = `[${queryEmbedding.join(',')}]`;
    const query = `
      SELECT content, 1 - (embedding <=> $1::vector) AS similarity
      FROM documents
      ORDER BY embedding <=> $1::vector
      LIMIT $2
    `;
    const values = [embeddingString, limit];
    const res = await client.query(query, values);
    return res.rows;
  } finally {
    client.release();
  }
}

/**
 * Add a document to the vector store
 * @param {string} content - Text content
 * @param {number[]} embedding - Embedding vector
 * @returns {Promise<void>}
 */
async function addDocument(content, embedding) {
  const client = await pool.connect();
  try {
    const embeddingString = `[${embedding.join(',')}]`;
    const query = `
      INSERT INTO documents (content, embedding)
      VALUES ($1, $2::vector)
    `;
    const values = [content, embeddingString];
    await client.query(query, values);
  } finally {
    client.release();
  }
}

module.exports = {
  search,
  addDocument
};