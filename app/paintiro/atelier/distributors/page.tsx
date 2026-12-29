import { sql } from "@/lib/db";
import DistributorsClient from "./DistributorsClient";

export default async function DistributorsPage() {
  const distributors = await sql`
    SELECT id, wilaya, name, city, address, phone, type, lat, lng
    FROM distributors ORDER BY wilaya, name
  `;
  return <DistributorsClient distributors={distributors as any[]} />;
}
