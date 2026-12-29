import { existsSync } from "node:fs";
import path from "node:path";
import { notFound } from "next/navigation";
import { preload } from "react-dom";
import AiAssistant from "@/components/AiAssistant";
import DeferredSection from "@/components/DeferredSection";
import Footer from "@/components/Footer";
import ProductShowcase from "@/components/ProductShowcase";
import Loader from "@/components/Loader";
import Navbar from "@/components/Navbar";
import OffscreenPause from "@/components/OffscreenPause";
import About from "@/components/sections/About";
import Articles from "@/components/sections/Articles";
import Audience from "@/components/sections/Audience";
import ColorCities from "@/components/sections/ColorCities";
import Colors from "@/components/sections/Colors";
import Distributor from "@/components/sections/Distributor";
import Factory from "@/components/sections/Factory";
import Newsletter from "@/components/sections/Newsletter";
import PaintWall from "@/components/sections/PaintWall";
import RoomVisualizer from "@/components/sections/RoomVisualizer";
import Solutions from "@/components/sections/Solutions";
import TenYearTest from "@/components/sections/TenYearTest";
import WhyPaintiro from "@/components/sections/WhyPaintiro";
import DripDivider from "@/components/ui/DripDivider";
import { getPublicArticleCards } from "@/lib/articles";
import { content, isLocale } from "@/lib/content";
import { PRODUCTS } from "@/lib/chapters";
import { getPublicDistributors } from "@/lib/distributors";
import { getSolutionsContent } from "@/lib/solutions";
import { experienceContent } from "@/lib/content-experience";
import { sectionsContent } from "@/lib/content-sections";

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  // The loader waits for these: fetch them with the HTML, not after the scripts. Mascot first.
  for (const file of ["/rogi.bin", "/studio-env.bin", ...PRODUCTS.map((p) => p.model)]) {
    preload(file, { as: "fetch", crossOrigin: "anonymous" });
  }

  const t = content[locale];
  const s = sectionsContent[locale];
  const x = experienceContent[locale];
  const hasLogo = existsSync(path.join(process.cwd(), "public", "logo.png"));
  const [articles, distributors, solutions] = await Promise.all([
    getPublicArticleCards(locale),
    getPublicDistributors(),
    getSolutionsContent(locale),
  ]);

  return (
    <>
      <Loader line={t.loader.line} />
      <OffscreenPause />
      <Navbar locale={locale} nav={t.nav} hasLogo={hasLogo} />

      <main>
        {/* 01–03 Hero: scroll-controlled 3D product showcase */}
        <ProductShowcase hero={t.hero} products={t.products} />
        {/* Interactive: the visitor paints a raw, cracked wall */}
        <DeferredSection order={1}>
          <PaintWall content={x.wall} />
        </DeferredSection>
        {/* Made in our factory: scroll-driven production line */}
        <DeferredSection order={2}>
          <DripDivider paint="#E8372C" background="#141414" />
          <Factory content={x.factory} />
        </DeferredSection>
        {/* 07 Solutions */}
        <DeferredSection order={3}>
          <DripDivider paint="#141414" background="#F6F5F2" />
          <Solutions content={solutions} locale={locale} />
        </DeferredSection>
        {/* 08 Colors */}
        <DeferredSection order={4}>
          <Colors content={s.colors} locale={locale} />
        </DeferredSection>
        {/* Algeria in color: city palettes, horizontal journey */}
        <DeferredSection order={5}>
          <ColorCities content={x.cities} locale={locale} />
        </DeferredSection>
        {/* Room color visualizer (before / after) */}
        <DeferredSection order={6}>
          <RoomVisualizer content={s.visualizer} locale={locale} />
        </DeferredSection>
        {/* The 10-year test: ordinary paint vs PAINTIRO */}
        <DeferredSection order={7}>
          <TenYearTest content={x.test} />
        </DeferredSection>
        {/* 09 Why PAINTIRO */}
        <DeferredSection order={8}>
          <WhyPaintiro content={s.why} />
        </DeferredSection>
        {/* 10 Latest articles */}
        <DeferredSection order={9}>
          <Articles content={s.articles} items={articles} />
        </DeferredSection>
        {/* 11 About */}
        <DeferredSection order={10}>
          <About content={s.about} stats={s.why.stats} />
        </DeferredSection>
        {/* Who are you? Homeowner / painter / distributor */}
        <DeferredSection order={11}>
          <Audience content={x.audience} />
        </DeferredSection>
        {/* 12 Find a distributor */}
        <DeferredSection order={12}>
          <Distributor content={s.distributor} distributors={distributors} />
        </DeferredSection>
        {/* 13 Newsletter */}
        <DeferredSection order={13}>
          <Newsletter content={s.newsletter} />
        </DeferredSection>
      </main>

      {/* 14 Footer */}
      <DeferredSection order={14}>
        <Footer content={s.footer} locale={locale} languageLabel={t.nav.language} hasLogo={hasLogo} />
      </DeferredSection>

      {/* 06 PAINTIRO AI (floating) */}
      <AiAssistant content={s.ai} />
    </>
  );
}
