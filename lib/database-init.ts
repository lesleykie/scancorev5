import { Pool } from "pg"

const initSQL = `
  -- Create users table
  CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'user',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  );

  -- Create modules table
  CREATE TABLE IF NOT EXISTS modules (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    version VARCHAR(50) NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT false,
    config JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  );

  -- Create settings table
  CREATE TABLE IF NOT EXISTS settings (
    id SERIAL PRIMARY KEY,
    key VARCHAR(255) NOT NULL UNIQUE,
    value TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  );

  -- Insert default admin user (password: admin123 - should be changed after install)
  INSERT INTO users (username, email, password, role) 
  VALUES ('admin', 'admin@scancore.local', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin')
  ON CONFLICT (username) DO NOTHING;

  -- Insert installation complete setting
  INSERT INTO settings (key, value) 
  VALUES ('installation_complete', 'true')
  ON CONFLICT (key) DO UPDATE SET value = 'true';
`

export async function initializeDatabase(): Promise<{ success: boolean; error?: string }> {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  })

  try {
    const client = await pool.connect()

    // Execute the initialization SQL
    await client.query(initSQL)

    client.release()
    await pool.end()

    return { success: true }
  } catch (error) {
    console.error("Database initialization error:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    }
  }
}

export async function checkInstallationStatus(): Promise<boolean> {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  })

  try {
    const client = await pool.connect()

    // Check if settings table exists and has installation_complete
    const result = await client.query("SELECT value FROM settings WHERE key = 'installation_complete' LIMIT 1")

    client.release()
    await pool.end()

    return result.rows.length > 0 && result.rows[0].value === "true"
  } catch (error) {
    // If there's an error (like table doesn't exist), installation is not complete
    return false
  }
}
