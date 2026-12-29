/**
 * Neon serverless PostgreSQL client.
 * Import `sql` and use it as a tagged-template SQL executor.
 *
 * Usage:
 *   const rows = await sql`SELECT * FROM products WHERE id = ${id}`;
 *   const rows = await sql`SELECT * FROM products WHERE id = ANY(${ids})`;
 */
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");

export const sql = neon(url);
