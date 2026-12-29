/**
 * Images stored in Neon (bytea), served by /api/images/[id].
 * Uploads are normalised to WebP so the database stays small.
 */
import "server-only";
import sharp from "sharp";
import { sql } from "./db";

export const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;
const MAX_EDGE = 2000;

export type StoredImage = { id: string; url: string; width: number; height: number; bytes: number };

export async function saveImage(input: Buffer, name: string | null): Promise<StoredImage> {
  // Keep transparency (product tins are cut out), cap the long edge, strip metadata.
  const { data, info } = await sharp(input, { failOn: "error" })
    .rotate()
    .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82, alphaQuality: 90, effort: 5 })
    .toBuffer({ resolveWithObject: true });

  const rows = await sql`
    INSERT INTO images (data, mime, width, height, bytes, name)
    VALUES (decode(${data.toString("hex")}, 'hex'), 'image/webp', ${info.width}, ${info.height}, ${data.length}, ${name})
    RETURNING id
  `;
  const id = rows[0].id as string;
  return { id, url: `/api/images/${id}`, width: info.width, height: info.height, bytes: data.length };
}

export async function readImage(id: string): Promise<{ data: Buffer; mime: string } | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const rows = await sql`SELECT encode(data, 'base64') AS b64, mime FROM images WHERE id = ${id}`;
  if (!rows[0]) return null;
  return { data: Buffer.from(rows[0].b64 as string, "base64"), mime: rows[0].mime as string };
}
