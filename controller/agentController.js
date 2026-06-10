const mistralService = require('../services/mistralService');
const embeddingService = require('../services/embeddingService');
const vectorSearchService = require('../services/vectorSearchService');
const sqlService = require('../services/sqlService');
const {knowledgeDocs, employees} = require('../sampleData'); // Assuming this is a module that exports an array of documents

/**
 * Main handler for chat requests
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
async function handleChat(req, res) {
  try {
    const { query } = req.body;

    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    // Step 1: Query Understanding - Use Mistral to determine intent
    const intent = await mistralService.classifyIntent(query);
    console.log('intent:', intent);

    // Step 2: Embedding Generation
    const queryEmbedding = await embeddingService.generateEmbedding(query);
    console.log('queryEmbedding:', queryEmbedding);

    let context = {
      semanticResults: [],
      sqlResults: [],
      intent: intent
    };

    // Step 3: Vector Search (if intent includes semantic search)
    if (intent.includes('semantic') || intent.includes('hybrid')) {
      context.semanticResults = await vectorSearchService.search(queryEmbedding, 5); // top 5
      console.log('Semantic Search Results:', context.semanticResults);
    }

    // Step 4: Optional SQL Tool (if intent includes database query)
    if (intent.includes('database') || intent.includes('hybrid')) {
      // Generate SQL query based on intent and schema
      const sqlQuery = await mistralService.generateSQLQuery(query, context);
      console.log('Generated SQL Query:', sqlQuery);
      if (sqlQuery) {
        context.sqlResults = await sqlService.executeQuery(sqlQuery);
        console.log('SQL Query Results:', context.sqlResults);
      }
    }

    // Step 5: Context Aggregator (combine results)
    const aggregatedContext = await aggregateContext(context);

    // Step 6: Use Mistral to generate final answer
    const finalAnswer = await mistralService.generateFinalAnswer(query, aggregatedContext);
    console.log('Final Answer:', finalAnswer);

    // Step 7: Return response
    res.json({
      answer: finalAnswer,
      intent: intent,
      // Optionally include context for debugging
      // context: aggregatedContext
    });
  } catch (error) {
    console.error('Error in handleChat:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Aggregate context from semantic and SQL results
 * @param {Object} context - Context object
 * @returns {Promise<Object>} Aggregated context
 */
async function aggregateContext(context) {
  // Simple aggregation: concatenate text from semantic results and format SQL results
  const semanticText = context.semanticResults
    .map(result => result.content) // assuming semantic results have a content field
    .join('\n');

  const sqlText = context.sqlResults
    .map(row => Object.values(row).join(': '))
    .join('\n');

  return {
    semanticContext: semanticText,
    sqlContext: sqlText,
    intent: context.intent
  };
}

async function embeddingScript() {
  return await embeddingService.embeddingScript();

}

module.exports = {
  handleChat,
  embeddingScript
};