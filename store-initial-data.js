// store-initial-data.js
require('dotenv').config();
const { Pool } = require('pg');
const { employees, departments } = require('./sampleData');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

(async () => {
  const client = await pool.connect();
  try {
    // Ensure tables exist (optional, in case setup.sql wasn't run)
    await client.query(`
      CREATE TABLE IF NOT EXISTS employees (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100),
        department VARCHAR(50),
        position VARCHAR(50),
        salary INTEGER
      );
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS departments (
        id SERIAL PRIMARY KEY,
        name VARCHAR(50),
        budget INTEGER
      );
    `);
    console.log('✅ Tables ensured');

    // Insert employees
    for (const emp of employees) {
      const { name, department, role, bio } = emp;
      // Use role as position; salary left as NULL (unknown)
      await client.query(
        `INSERT INTO employees (name, department, position, salary)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT DO NOTHING`,
        [name, department, role, null]
      );
      console.log(`👤 Inserted employee: ${name}`);
    }

    // Insert departments
    for (const dept of departments) {
      const { name, budget } = dept;
      await client.query(
        `INSERT INTO departments (name, budget)
         VALUES ($1, $2)
         ON CONFLICT DO NOTHING`,
        [name, budget]
      );
      console.log(`🏢 Inserted department: ${name} (budget: $${budget})`);
    }

    console.log('\n🎉 Initial employee and department records stored successfully!');
  } catch (err) {
    console.error('❌ Error storing initial data:', err);
  } finally {
    client.release();
    await pool.end();
  }
})();