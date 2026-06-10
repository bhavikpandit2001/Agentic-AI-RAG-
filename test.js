try {
  const agentController = require('./controller/agentController');
  const mistralService = require('./services/mistralService');
  const embeddingService = require('./services/embeddingService');
  const vectorSearchService = require('./services/vectorSearchService');
  const sqlService = require('./services/sqlService');
  console.log('All modules loaded successfully');
  console.log('agentController:', typeof agentController.handleChat === 'function' ? 'handleChat function exists' : 'missing');
  console.log('mistralService:', typeof mistralService.classifyIntent === 'function' ? 'classifyIntent function exists' : 'missing');
  console.log('embeddingService:', typeof embeddingService.generateEmbedding === 'function' ? 'generateEmbedding function exists' : 'missing');
  console.log('vectorSearchService:', typeof vectorSearchService.search === 'function' ? 'search function exists' : 'missing');
  console.log('sqlService:', typeof sqlService.executeQuery === 'function' ? 'executeQuery function exists' : 'missing');
} catch (error) {
  console.error('Error loading modules:', error.message);
}