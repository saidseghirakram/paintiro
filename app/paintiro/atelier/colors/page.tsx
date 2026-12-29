import { sql } from "@/lib/db";
import ColorsClient from "./ColorsClient";

export default async function ColorsPage() {
  const colors = await sql`
    SELECT code, hex, family, name_en, name_fr, popular, sort_order
    FROM colors ORDER BY family, sort_order
  `;
  return <ColorsClient colors={colors as any[]} />;
}
