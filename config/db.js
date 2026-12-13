import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const databaseName = process.env.DB_NAME?.trim() || 'casex_db';
const hasDatabaseSettings = Boolean(
  process.env.DB_HOST?.trim() &&
    process.env.DB_USER?.trim() &&
    process.env.DB_PASSWORD !== undefined
);

export const databaseConfiguration = Object.freeze({
  configured: hasDatabaseSettings,
  databaseName,
  host: process.env.DB_HOST?.trim() || '',
  port: Number.parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER?.trim() || '',
  password: process.env.DB_PASSWORD || '',
});

export const databasePool = databaseConfiguration.configured
  ? mysql.createPool({
      host: databaseConfiguration.host,
      port: databaseConfiguration.port,
      user: databaseConfiguration.user,
      password: databaseConfiguration.password,
      database: databaseConfiguration.databaseName,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      enableKeepAlive: true,
      charset: 'utf8mb4',
      timezone: 'Z',
      ssl: {
        minVersion: 'TLSv1.2',
        rejectUnauthorized: true,
      },
    })
  : null;

const safeDbMessages = {
  ECONNREFUSED: 'MySQL refused the connection. Check the service and DB_HOST/DB_PORT.',
  ETIMEDOUT: 'MySQL connection timed out. Check the service and network settings.',
  ENOTFOUND: 'The configured MySQL host could not be resolved.',
  ER_ACCESS_DENIED_ERROR: 'MySQL rejected the configured credentials.',
  ER_BAD_DB_ERROR: 'The configured database does not exist. Run the database setup command.',
  DB_NOT_CONFIGURED: 'Set DB_HOST, DB_USER, and DB_PASSWORD in the server environment.',
};

export const safeDatabaseError = error => ({
  code: safeDbMessages[error?.code] ? error.code : 'DATABASE_ERROR',
  message:
    safeDbMessages[error?.code] ||
    'The MySQL operation failed. Check the server configuration and database logs.',
});

export async function queryDatabase(sql, params = []) {
  if (!databasePool) {
    const error = new Error('Database settings are missing.');
    error.code = 'DB_NOT_CONFIGURED';
    throw error;
  }
  return databasePool.execute(sql, params);
}

export async function withDatabaseTransaction(callback) {
  if (!databasePool) {
    const error = new Error('Database settings are missing.');
    error.code = 'DB_NOT_CONFIGURED';
    throw error;
  }
  const connection = await databasePool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function closeDatabasePool() {
  if (databasePool) {
    await databasePool.end();
  }
}