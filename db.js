const { Pool } = require('pg');
const { drizzle } = require('drizzle-orm/node-postgres');
const { cruiseRecommendations } = require('./schema');

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL must be set. Did you forget to provision a database?');
}

const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

const db = drizzle(pool, { schema: { cruiseRecommendations } });

module.exports = { db, cruiseRecommendations };