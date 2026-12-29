import type { NextRequest } from "next/server";
import { getSwatches, getSwatchesByFamily } from "@/lib/colors";
import type { ColorFamilyKey } from "@/lib/colors";

const FAMILIES = ["whites", "beiges", "greys", "blues", "greens", "reds"] as const;
function isFamily(v: string): v is ColorFamilyKey {
  return (FAMILIES as readonly string[]).includes(v);
}

/**
 * GET /api/colors
 *   ?family=whites|beiges|...  (optional filter)
 *
 * Returns the full palette or one color family.
 */
export async function GET(request: NextRequest) {
  const familyParam = request.nextUrl.searchParams.get("family");

  if (familyParam) {
    if (!isFamily(familyParam)) {
      return Response.json({ error: "Unknown color family" }, { status: 400 });
    }
    const swatches = await getSwatchesByFamily(familyParam);
    return Response.json({ family: familyParam, swatches });
  }

  const swatches = await getSwatches();
  return Response.json({ swatches });
}
