/**
 * Distributors — DB-backed async functions (server-only).
 * Client components must import from "@/lib/distributors-data" instead.
 */
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { sql } from "./db";

// Re-export types/data so server code can use a single import path.
export type { DistributorType, Distributor } from "./distributors-data";
export { DISTRIBUTORS } from "./distributors-data";

import type { Distributor } from "./distributors-data";

/** Fetch all distributors, optionally filtered by wilaya number. */
export async function getDistributors(wilaya?: number): Promise<Distributor[]> {
  const rows = wilaya != null
    ? await sql`
        SELECT id, wilaya, name, city, address, phone, type, lat, lng
        FROM distributors
        WHERE wilaya = ${wilaya}
        ORDER BY name
      `
    : await sql`
        SELECT id, wilaya, name, city, address, phone, type, lat, lng
        FROM distributors
        ORDER BY wilaya, name
      `;

  return rows.map((r) => ({
    id:      r.id as string,
    wilaya:  r.wilaya as number,
    name:    r.name as string,
    city:    r.city as string,
    address: r.address as string,
    phone:   (r.phone as string) || undefined,
    type:    r.type as Distributor["type"],
    lat:     (r.lat as number) || undefined,
    lng:     (r.lng as number) || undefined,
  }));
}

/** Fetch a single distributor by id. */
export async function getDistributorById(id: string): Promise<Distributor | null> {
  const rows = await sql`
    SELECT id, wilaya, name, city, address, phone, type, lat, lng
    FROM distributors
    WHERE id = ${id}
  `;
  if (!rows.length) return null;
  const r = rows[0];
  return {
    id:      r.id as string,
    wilaya:  r.wilaya as number,
    name:    r.name as string,
    city:    r.city as string,
    address: r.address as string,
    phone:   (r.phone as string) || undefined,
    type:    r.type as Distributor["type"],
    lat:     (r.lat as number) || undefined,
    lng:     (r.lng as number) || undefined,
  };
}

/** Points of sale for the public map: cached, refreshed by the atelier on every change. */
export async function getPublicDistributors(): Promise<Distributor[]> {
  "use cache";
  cacheTag("distributors");
  cacheLife("days");
  return getDistributors();
}
