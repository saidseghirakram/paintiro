import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { decrypt } from "@/lib/session";

const ATELIER_PREFIX = "/paintiro/atelier";
const LOGIN_PATH = "/paintiro/atelier/connexion";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith(ATELIER_PREFIX)) return NextResponse.next();
  if (pathname === LOGIN_PATH) return NextResponse.next();

  const token = request.cookies.get("__pt_atelier")?.value;
  const session = await decrypt(token);

  if (!session) {
    // Upload is called with fetch: answer 401 instead of redirecting to the login page.
    if (pathname === `${ATELIER_PREFIX}/upload`) {
      return NextResponse.json({ error: "Your session expired. Sign in again, then upload." }, { status: 401 });
    }
    const loginUrl = new URL(LOGIN_PATH, request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/paintiro/atelier/:path*"],
};
