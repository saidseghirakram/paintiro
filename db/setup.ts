/**
 * Apply db/schema.sql to the Neon database.
 *
 * Usage:
 *   npx tsx --env-file=.env.local db/setup.ts
 */
import { neon } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL not set — pass --env-file=.env.local");
  process.exit(1);
}

const sql = neon(url);

// neon supports sql.query(text) for raw strings (no value placeholders needed for DDL)
function run(query: string) {
  return sql.query(query);
}

const dir = path.dirname(fileURLToPath(import.meta.url));
const schema = readFileSync(path.join(dir, "schema.sql"), "utf-8");

// Strip comment lines, then split on semicolons
const statements = schema
  .replace(/^--.*$/gm, "")   // remove single-line comments
  .split(";")
  .map((s) => s.trim())
  .filter((s) => s.length > 0);

console.log(`⚙  Running ${statements.length} statements…\n`);

for (const stmt of statements) {
  process.stdout.write("  " + stmt.slice(0, 60).replace(/\s+/g, " ") + "…");
  await run(stmt);
  process.stdout.write(" ✓\n");
}

console.log("\n✅ Schema applied.");
