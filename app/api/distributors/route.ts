import type { NextRequest } from "next/server";
import { getDistributors } from "@/lib/distributors";

/**
 * GET /api/distributors
 *   ?wilaya=16   (optional — filter by wilaya number)
 *
 * Returns all points of sale, optionally filtered by wilaya.
 */
export async function GET(request: NextRequest) {
  const wilayaParam = request.nextUrl.searchParams.get("wilaya");
  const wilaya = wilayaParam != null ? Number(wilayaParam) : undefined;

  if (wilaya != null && (Number.isNaN(wilaya) || wilaya < 1 || wilaya > 58)) {
    return Response.json({ error: "Invalid wilaya number" }, { status: 400 });
  }

  const distributors = await getDistributors(wilaya);
  return Response.json({ distributors });
}
