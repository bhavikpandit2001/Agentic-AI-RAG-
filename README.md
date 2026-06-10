# Agentic RAG System

A lightweight but production-style Agentic Retrieval-Augmented Generation (RAG) system using Node.js, Express, Mistral LLM (via API), and PostgreSQL with pgvector.

## Features

- Natural language query understanding
- Semantic search using embeddings
- Optional structured data querying via SQL
- Hybrid reasoning combining both sources
- Mistral LLM for final answer generation

## Architecture

```
User Query
↓
Express API (/chat)
↓
Agent Controller (Mistral Planner)
↓
Embedding Generator (Mistral API)
↓
Vector Search (PostgreSQL + pgvector)
↓
Optional SQL Tool (structured data)
↓
Context Aggregator
↓
Mistral Final Answer Generator
↓
Response
```

## Setup

### Prerequisites

- Node.js (v16+)
- PostgreSQL with pgvector extension installed
- Mistral API key

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   Copy `.env.example` to `.env` and adjust values as needed.
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your configuration (especially add your Mistral API key).

4. Set up the database:
   ```bash
   psql -h localhost -U your_username -d your_database -f setup.sql
   ```
   Make sure to create the database first if it doesn't exist.

### Usage

Start the server:
```bash
npm start
```
Or directly:
```bash
node server.js
```

The API will be available at `http://localhost:3000/chat`.

Send a POST request to `/chat` with JSON body:
```json
{
  "query": "Your natural language question here"
}
```

### Example

```bash
curl -X POST http://localhost:3000/chat \
  -H "Content-Type: application/json" \
  -d '{"query": "Find employees who are expert in Node.js"}'
```

### Data Initialization

Before starting the server, you need to populate the database with the initial data and generate embeddings for semantic search.

1. Populate the structured data (employees and departments) for SQL queries:
   ```bash
   node store-initial-data.js
   ```

2. Generate and store embeddings for knowledge documents and employees (for semantic search):
   ```bash
   node store-embeddings.js
   ```

Note: These scripts read from `sampleData.js` and insert data into the database. The `store-initial-data.js` script populates the `employees` and `departments` tables (used by the SQL tool). The `store-embeddings.js` script populates the `documents` table with vector embeddings (used by the vector search).

It is recommended to run both scripts after setting up the database and before starting the server.

## Project Structure

- `server.js` - Express entry point
- `controller/agentController.js` - Main agent logic
- `services/mistralService.js` - Mistral LLM integration (API)
- `services/embeddingService.js` - Embedding generation (Mistral API)
- `services/vectorSearchService.js` - Vector search in PostgreSQL
- `services/sqlService.js` - SQL query execution and schema introspection
- `setup.sql` - Database schema setup

## Notes

- The system uses Mistral API for both generation and embeddings. You need a valid Mistral API key.
- The embedding model `mistral-embed` is used for generating embeddings.
- Only SELECT queries are allowed for safety.
- For production, consider adding authentication, rate limiting, and more robust error handling.

## License

ISC