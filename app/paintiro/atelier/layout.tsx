import type { Metadata } from "next";
import { getSession } from "@/lib/session";
import { sql } from "@/lib/db";
import AtelierNav from "./_components/AtelierNav";

export const metadata: Metadata = {
  title: "Atelier — PAINTIRO",
  robots: { index: false, follow: false },
};

// Private, live data on every request: nothing here can be prerendered.
export const instant = false;

async function getCounts() {
  try {
    const [r] = await sql`SELECT
      (SELECT COUNT(*) FROM products) AS products,
      (SELECT COUNT(*) FROM categories) AS categories,
      (SELECT COUNT(*) FROM colors) AS colors,
      (SELECT COUNT(*) FROM articles) AS articles,
      (SELECT COUNT(*) FROM distributors) AS distributors`;
    return {
      products: Number(r.products), categories: Number(r.categories), colors: Number(r.colors),
      articles: Number(r.articles), distributors: Number(r.distributors),
    };
  } catch {
    return {};
  }
}

export default async function AtelierLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  const counts = session ? await getCounts() : {};

  return (
    <html lang="fr">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&display=swap" rel="stylesheet" />
      </head>
      <body style={{
        margin: 0,
        background: "#f5f4f1",
        color: "#1c1c1a",
        fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
        WebkitFontSmoothing: "antialiased",
      }}>
        {session && <AtelierNav adminName={session.name} counts={counts} />}
        <div style={{
          marginLeft: session ? 264 : 0,
          minHeight: "100vh",
          padding: session ? "30px 36px 48px 20px" : 0,
        }}>
          {children}
        </div>
      </body>
    </html>
  );
}
