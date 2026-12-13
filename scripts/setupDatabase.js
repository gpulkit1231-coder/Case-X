import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();
const database = process.env.DB_NAME?.trim() || 'casex_db';
const required = ['DB_HOST', 'DB_USER'];
const missing = required.filter(key => !process.env[key]?.trim());
if (process.env.DB_PASSWORD === undefined) missing.push('DB_PASSWORD');
if (missing.length) {
  console.error(`Database setup requires these environment settings: ${missing.join(', ')}`);
  process.exit(1);
}
if (!/^[A-Za-z0-9_]+$/.test(database)) {
  console.error('DB_NAME may contain only letters, numbers, and underscores.');
  process.exit(1);
}

let connection;
try {
  connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number.parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    charset: 'utf8mb4',
    allowPublicKeyRetrieval: ['localhost', '127.0.0.1', '::1'].includes(String(process.env.DB_HOST).toLowerCase()) || process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true',
  });
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci`);
  await connection.changeUser({ database });
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const schema = await readFile(path.join(root, 'database', 'schema.sql'), 'utf8');
  for (const statement of schema.split(';').map(item => item.trim()).filter(Boolean)) await connection.query(statement);
  const [tables] = await connection.query('SELECT COUNT(*) AS table_count FROM information_schema.tables WHERE table_schema = ?', [database]);
  console.log(`Database schema applied to ${database}: ${tables[0].table_count} tables are present. Existing rows were not deleted.`);
} catch (error) {
  console.error(`Database setup failed (${error.code || 'DATABASE_ERROR'}). Check MySQL service and DB settings.`);
  process.exitCode = 1;
} finally {
  if (connection) await connection.end();
}
