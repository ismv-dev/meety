import pg from 'pg';

const { Pool } = pg;

const connectionString =
  process.env['DATABASE_URL'] ||
  `postgres://${process.env['DB_USER'] || 'meety_user'}:${process.env['DB_PASSWORD'] || 'meety_password'}@${process.env['DB_HOST'] || 'localhost'}:${process.env['DB_PORT'] || '5432'}/${process.env['DB_NAME'] || 'meety_db'}`;

export const pool = new Pool({
  connectionString,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

let dbInitPromise: Promise<void> | null = null;

/**
 * Initializes the database schema and meety_users table with security constraints and retry logic.
 */
export async function initializeDatabase(retries = 5, delayMs = 2000): Promise<void> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const client = await pool.connect();
      try {
        await client.query(`
          CREATE TABLE IF NOT EXISTS meety_users (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            first_name VARCHAR(100) NOT NULL,
            last_name VARCHAR(100) NOT NULL,
            age SMALLINT NOT NULL CHECK (age >= 18 AND age <= 120),
            email VARCHAR(255) UNIQUE NOT NULL,
            country_code VARCHAR(10) NOT NULL,
            phone VARCHAR(30) NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
          );

          CREATE INDEX IF NOT EXISTS idx_meety_users_email ON meety_users (LOWER(email));
        `);
        console.log('✓ Database initialized successfully with table "meety_users"');
        return;
      } finally {
        client.release();
      }
    } catch (error) {
      console.warn(
        `⚠️ Intento de conexión a base de datos (${attempt}/${retries}): ${(error as Error).message}`
      );
      if (attempt < retries) {
        await new Promise((res) => setTimeout(res, delayMs));
      } else {
        throw error;
      }
    }
  }
}

export function ensureDatabaseReady(): Promise<void> {
  if (!dbInitPromise) {
    dbInitPromise = initializeDatabase().catch((err) => {
      dbInitPromise = null; // allow retry on subsequent requests
      throw err;
    });
  }
  return dbInitPromise;
}
