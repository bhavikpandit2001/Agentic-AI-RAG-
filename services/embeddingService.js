const axios = require('axios');
const dotenv = require('dotenv');
dotenv.config();
const { Pool } = require('pg');
const {knowledgeDocs, employees} = require('../sampleData'); // Assuming this is a module that exports an array of documents

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

console.log('Database connection pool created with config:', {
  connectionString: process.env.DATABASE_URL
});


const MISTRAL_API_KEY = process.env.MISTRAL_API_KEY;
const MISTRAL_API_URL = 'https://api.mistral.ai/v1';
const EMBEDDING_MODEL = process.env.EMBEDDING_MODEL || 'mistral-embed';

/**
 * Generate embedding for a given text using Mistral's embedding API
 * @param {string} text - Input text
 * @returns {Promise<number[]>} Embedding vector
 */
async function generateEmbedding(text) {
  try {
    const response = await axios.post(`${MISTRAL_API_URL}/embeddings`, {
      model: EMBEDDING_MODEL,
      input: text
    }, {
      headers: {
        'Authorization': `Bearer ${MISTRAL_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data.data[0].embedding;
  } catch (error) {
    console.error('Error generating embedding:', error.response ? error.response.data : error.message);
    throw new Error('Failed to generate embedding from Mistral API');
  }
}


function formatKnowledgeDoc(doc) {
  return `
TYPE: Knowledge Document
TITLE: ${doc.title}
CONTENT: ${doc.content}
`.trim();
}

function formatEmployee(emp) {
  return `
TYPE: Employee Profile
NAME: ${emp.name}
ROLE: ${emp.role}
DEPARTMENT: ${emp.department}
BIO: ${emp.bio}
`.trim();
}

async function embeddingScript() {
  const client = await pool.connect();

  try {
    // -------------------------
    // 1️⃣ KNOWLEDGE DOCS
    // -------------------------
    for (const doc of knowledgeDocs) {
      const text = formatKnowledgeDoc(doc);
      const embedding = await generateEmbedding(text);

      const embeddingString = `[${embedding.join(',')}]`;

      await client.query(
        `INSERT INTO documents (content, embedding)
         VALUES ($1, $2::vector)`,
        [text, embeddingString]
      );

      console.log(`Inserted doc: ${doc.title}`);
    }

    // -------------------------
    // 2️⃣ EMPLOYEES
    // -------------------------
    for (const emp of employees) {
      const text = formatEmployee(emp);
      const embedding = await generateEmbedding(text);

      const embeddingString = `[${embedding.join(',')}]`;

      await client.query(
        `INSERT INTO documents (content, embedding)
         VALUES ($1, $2::vector)`,
        [text, embeddingString]
      );

      console.log(`Inserted employee: ${emp.name}`);
    }

    console.log("✅ All embeddings stored successfully");
  } catch (err) {
    console.error("Error inserting embeddings:", err);
  } finally {
    client.release();
  }
}


module.exports = {
  generateEmbedding,
  embeddingScript
};