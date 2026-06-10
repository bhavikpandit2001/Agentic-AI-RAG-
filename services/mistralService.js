const axios = require('axios');
const dotenv = require('dotenv');
dotenv.config();

const MISTRAL_API_KEY = process.env.MISTRAL_API_KEY;
const MISTRAL_API_URL = 'https://api.mistral.ai/v1';
const MISTRAL_MODEL = process.env.MISTRAL_MODEL || 'mistral-large-latest';

/**
 * Call Mistral API to generate text
 * @param {string} prompt - The prompt to send to the model
 * @param {string} model - The model to use (default from env)
 * @returns {Promise<string>} Generated text
 */
async function callMistral(prompt, model = MISTRAL_MODEL) {
  try {
    const response = await axios.post(`${MISTRAL_API_URL}/chat/completions`, {
      model: model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 1000
    }, {
      headers: {
        'Authorization': `Bearer ${MISTRAL_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('Error calling Mistral API:', error.response ? error.response.data : error.message);
    throw new Error('Failed to generate text from Mistral API');
  }
}

/**
 * Classify the intent of the user query
 * @param {string} query - User query
 * @returns {Promise<string[]>} Array of intent types (e.g., ['semantic'], ['database'], ['hybrid'], ['general'])
 */
async function classifyIntent(query) {
  const prompt = `
You are an AI assistant that classify user queries into one or more of the following intent types:
- semantic search: when the user wants to find information based on meaning (e.g., "find documents about Node.js")
- database query: when the user wants to query structured data (e.g., "how many employees are in the engineering department?")
- hybrid: when the user wants both semantic search and database query (e.g., "find employees who are experts in Node.js and list their salaries")
- general reasoning: when the user asks a general question that doesn't require search or database (e.g., "what is the capital of France?")

User query: "${query}"

Return ONLY a JSON array of strings representing the intent types. For example: ["semantic"] or ["database", "semantic"] for hybrid.
Do not return any other text.
  `;

  const response = await callMistral(prompt);
  // Extract JSON array from response
  try {
    // Find JSON array in the response
    const jsonMatch = response.match(/\[.*\]/s);
    if (jsonMatch) {
      const intentArray = JSON.parse(jsonMatch[0]);
      return Array.isArray(intentArray) ? intentArray : ['general'];
    }
    // Fallback: if not JSON, check for keywords
    const lowerResponse = response.toLowerCase();
    if (lowerResponse.includes('semantic') && lowerResponse.includes('database')) {
      return ['hybrid'];
    } else if (lowerResponse.includes('semantic')) {
      return ['semantic'];
    } else if (lowerResponse.includes('database')) {
      return ['database'];
    } else {
      return ['general'];
    }
  } catch (e) {
    console.error('Failed to parse intent response:', response);
    return ['general']; // default to general reasoning
  }
}

/**
 * Generate a SQL query based on user query and database schema
 * @param {string} query - User query
 * @param {Object} context - Context from previous steps (may include semantic results)
 * @returns {Promise<string>} SQL query string
 */
async function generateSQLQuery(query, context) {
  // First, we need to get the database schema
  const { getDatabaseSchema } = require('./sqlService');
  const schema = await getDatabaseSchema();

  const prompt = `
You are an AI assistant that converts natural language questions into SQL queries.
Given the following database schema:

${schema}

User question: "${query}"

Generate a SQL query that answers the user question. Only return the SQL query, nothing else.
If the question cannot be answered with the given schema, return an empty string.
Do not include any explanations or markdown formatting.
  `;

  const response = await callMistral(prompt);
  // Clean up the response to extract SQL
  let sql = response.trim();
  // Remove any markdown code block formatting
  if (sql.startsWith('```')) {
    sql = sql.split('\n').slice(1, -1).join('\n');
  }
  return sql;
}

/**
 * Generate a final answer based on the user query and aggregated context
 * @param {string} query - Original user query
 * @param {Object} aggregatedContext - Context from semantic and SQL results
 * @returns {Promise<string>} Final answer
 */
async function generateFinalAnswer(query, aggregatedContext) {
  const prompt = `
You are an AI assistant that answers user queries based on provided context.
User query: "${query}"

Context from semantic search:
${aggregatedContext.semanticContext}

Context from database query:
${aggregatedContext.sqlContext}

Intent: ${aggregatedContext.intent}

Based on the above context, provide a clear and concise answer to the user query.
If the context is empty, use your general knowledge to answer.
  `;

  return await callMistral(prompt);
}

module.exports = {
  classifyIntent,
  generateSQLQuery,
  generateFinalAnswer,
  callMistral
};