/**
 * One-time seed script — migrates all static data into Neon.
 *
 * Run from the project root:
 *   npx tsx db/seed.ts
 *
 * Requires DATABASE_URL in .env.local (or set as an env var).
 */

// Run with: node --env-file=.env.local --import tsx/esm db/seed.ts
// Or:       npx tsx --env-file=.env.local db/seed.ts   (tsx ≥ 4.x)
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------
const CATEGORIES = [
  {
    slug: "interior", icon: "interior", sort_order: 1,
    image_url: "/solutions/interior.webp",
    title_en: "Interior", title_fr: "Intérieur",
    text_en: "Perfect finishes for living spaces.",
    text_fr: "Des finitions parfaites pour vos pièces.",
    details_en: "Living rooms, bedrooms and kitchens deserve a finish that is smooth, washable and rich in color.",
    details_fr: "Salons, chambres et cuisines méritent une finition lisse, lessivable et riche en couleur.",
    featured_product_id: "irovella",
  },
  {
    slug: "exterior", icon: "exterior", sort_order: 2,
    image_url: "/solutions/exterior.webp",
    title_en: "Exterior", title_fr: "Extérieur",
    text_en: "Durable protection for façades.",
    text_fr: "Une protection durable des façades.",
    details_en: "Rain, sun and wind: façade paint that resists the weather, keeps its color for years and dries fast.",
    details_fr: "Pluie, soleil et vent : une peinture façade qui résiste aux intempéries, garde sa couleur des années et sèche vite.",
    featured_product_id: "irofacade",
  },
  {
    slug: "ceilings", icon: "ceiling", sort_order: 3,
    image_url: "/solutions/ceiling.webp",
    title_en: "Ceilings", title_fr: "Plafonds",
    text_en: "Bright, seamless ceilings.",
    text_fr: "Des plafonds lumineux, sans raccord.",
    details_en: "A deep matt white that goes on easily, never drips and dries into one seamless film.",
    details_fr: "Un blanc mat profond, facile à appliquer, qui ne goutte pas et sèche en un film tendu sans raccord.",
    featured_product_id: "plafonya",
  },
  {
    slug: "renovation", icon: "renovation", sort_order: 4,
    image_url: "/solutions/renovation.webp",
    title_en: "Renovation", title_fr: "Rénovation",
    text_en: "New life for old surfaces.",
    text_fr: "Une nouvelle vie pour les vieux murs.",
    details_en: "Unify tired, stained or uneven walls with a 98% opacity fixer before the finishing coat.",
    details_fr: "Unifiez les murs fatigués, tachés ou irréguliers avec un fixateur 98 % d'opacité avant la finition.",
    featured_product_id: "fix-one",
  },
  {
    slug: "preparation", icon: "primer", sort_order: 5,
    image_url: "/solutions/preparation.webp",
    title_en: "Preparation", title_fr: "Préparation",
    text_en: "Fixers and primers that hold.",
    text_fr: "Fixateurs et primaires qui tiennent.",
    details_en: "Powdery or porous supports are locked and protected so the paint grips and lasts.",
    details_fr: "Les supports farineux ou poreux sont fixés et protégés pour que la peinture accroche et dure.",
    featured_product_id: "irocryl-4l",
  },
  {
    slug: "professionals", icon: "pro", sort_order: 6,
    image_url: "/solutions/professionals.webp",
    title_en: "Professionals", title_fr: "Professionnels",
    text_en: "Large formats for job sites.",
    text_fr: "Grands formats pour les chantiers.",
    details_en: "18 and 20 kg formats, consistent quality from one batch to the next.",
    details_fr: "Formats 18 et 20 kg, qualité constante d'un lot à l'autre.",
    featured_product_id: "irofacade",
  },
];

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------
type ProductRow = {
  id: string; name: string; image_url: string; image_width: number; image_height: number;
  accent: string; kind: string; finish: string; badge: string | null; sizes: string[];
  model_url: string | null; model_photo_url: string | null;
  coverage_m2: number; touch_dry_min: number; recoat_hours: number; coats: number;
  density: string; dry_extract: string; voc: string; coverage_range: string; temperature: string;
  sort_order: number;
};

const PRODUCTS: ProductRow[] = [
  {
    id: "irovella", name: "IROVELLA",
    image_url: "/products/irovella.webp", image_width: 1019, image_height: 1000,
    accent: "#E9E1D6", kind: "interior", finish: "satin", badge: "bestSeller",
    sizes: ["4 kg", "18 kg"],
    model_url: "/3d-products/IROVELLA.glb", model_photo_url: "/products/irovella.webp",
    coverage_m2: 12, touch_dry_min: 30, recoat_hours: 4, coats: 2,
    density: "1.32 ± 0.05 kg/L", dry_extract: "58 % ± 2", voc: "< 30 g/L",
    coverage_range: "10 – 12 m²/kg", temperature: "+5 °C → +35 °C", sort_order: 1,
  },
  {
    id: "irovella-mat", name: "IROVELLA MAT",
    image_url: "/products/irovella.webp", image_width: 1019, image_height: 1000,
    accent: "#DCD6CC", kind: "interior", finish: "matte", badge: "recommended",
    sizes: ["4 kg", "18 kg"],
    model_url: "/3d-products/IROVELLA.glb", model_photo_url: "/products/irovella.webp",
    coverage_m2: 11, touch_dry_min: 30, recoat_hours: 4, coats: 2,
    density: "1.48 ± 0.05 kg/L", dry_extract: "63 % ± 2", voc: "< 25 g/L",
    coverage_range: "9 – 11 m²/kg", temperature: "+5 °C → +35 °C", sort_order: 2,
  },
  {
    id: "irovella-velours", name: "IROVELLA VELOURS",
    image_url: "/products/irovella.webp", image_width: 1019, image_height: 1000,
    accent: "#D7DCD9", kind: "interior", finish: "velvet", badge: "new",
    sizes: ["4 kg", "18 kg"],
    model_url: "/3d-products/IROVELLA.glb", model_photo_url: "/products/irovella.webp",
    coverage_m2: 12, touch_dry_min: 45, recoat_hours: 6, coats: 2,
    density: "1.38 ± 0.05 kg/L", dry_extract: "60 % ± 2", voc: "< 30 g/L",
    coverage_range: "10 – 12 m²/kg", temperature: "+8 °C → +35 °C", sort_order: 3,
  },
  {
    id: "plafonya", name: "PLAFONYA",
    image_url: "/products/plafonya.webp", image_width: 1023, image_height: 1000,
    accent: "#ECEBE7", kind: "ceiling", finish: "matte", badge: "recommended",
    sizes: ["18 kg"],
    model_url: "/3d-products/PLAFONYA.glb", model_photo_url: "/products/plafonya.webp",
    coverage_m2: 10, touch_dry_min: 40, recoat_hours: 6, coats: 2,
    density: "1.55 ± 0.05 kg/L", dry_extract: "65 % ± 2", voc: "< 20 g/L",
    coverage_range: "8 – 10 m²/kg", temperature: "+5 °C → +35 °C", sort_order: 4,
  },
  {
    id: "plafonya-plus", name: "PLAFONYA PLUS",
    image_url: "/products/plafonya.webp", image_width: 1023, image_height: 1000,
    accent: "#DFE5E8", kind: "ceiling", finish: "matte", badge: "new",
    sizes: ["4 kg", "18 kg"],
    model_url: "/3d-products/PLAFONYA.glb", model_photo_url: "/products/plafonya.webp",
    coverage_m2: 10, touch_dry_min: 45, recoat_hours: 6, coats: 2,
    density: "1.50 ± 0.05 kg/L", dry_extract: "62 % ± 2", voc: "< 25 g/L",
    coverage_range: "8 – 10 m²/kg", temperature: "+8 °C → +30 °C", sort_order: 5,
  },
  {
    id: "fix-one", name: "FIX-ONE",
    image_url: "/products/fix-one.webp", image_width: 1023, image_height: 1000,
    accent: "#F1D9D3", kind: "primer", finish: "matte", badge: "bestSeller",
    sizes: ["18 kg"],
    model_url: "/3d-products/FIXONE.glb", model_photo_url: "/products/fix-one.webp",
    coverage_m2: 9, touch_dry_min: 30, recoat_hours: 3, coats: 1,
    density: "1.60 ± 0.05 kg/L", dry_extract: "66 % ± 2", voc: "< 20 g/L",
    coverage_range: "7 – 9 m²/kg", temperature: "+5 °C → +35 °C", sort_order: 6,
  },
  {
    id: "fix-one-pro", name: "FIX-ONE PRO",
    image_url: "/products/fix-one.webp", image_width: 1023, image_height: 1000,
    accent: "#E6D3C2", kind: "primer", finish: "matte", badge: null,
    sizes: ["25 kg"],
    model_url: "/3d-products/FIXONE.glb", model_photo_url: "/products/fix-one.webp",
    coverage_m2: 9, touch_dry_min: 30, recoat_hours: 3, coats: 1,
    density: "1.60 ± 0.05 kg/L", dry_extract: "66 % ± 2", voc: "< 20 g/L",
    coverage_range: "7 – 9 m²/kg", temperature: "+5 °C → +35 °C", sort_order: 7,
  },
  {
    id: "irocryl-1l", name: "IROCRYL 1L",
    image_url: "/products/irocryl-1l.webp", image_width: 381, image_height: 1000,
    accent: "#E3E7EA", kind: "fixer", finish: "transparent", badge: "new",
    sizes: ["1 L"],
    model_url: null, model_photo_url: null,
    coverage_m2: 15, touch_dry_min: 60, recoat_hours: 12, coats: 1,
    density: "1.02 ± 0.02 kg/L", dry_extract: "18 % ± 1", voc: "< 10 g/L",
    coverage_range: "10 – 15 m²/L", temperature: "+5 °C → +35 °C", sort_order: 8,
  },
  {
    id: "irocryl-4l", name: "IROCRYL 4L",
    image_url: "/products/irocryl-4l.webp", image_width: 909, image_height: 1000,
    accent: "#DCE3E6", kind: "fixer", finish: "transparent", badge: "recommended",
    sizes: ["4 L"],
    model_url: "/3d-products/IROCRYL.glb", model_photo_url: "/products/irocryl-4l.webp",
    coverage_m2: 15, touch_dry_min: 60, recoat_hours: 12, coats: 1,
    density: "1.02 ± 0.02 kg/L", dry_extract: "18 % ± 1", voc: "< 10 g/L",
    coverage_range: "10 – 15 m²/L", temperature: "+5 °C → +35 °C", sort_order: 9,
  },
  {
    id: "irofacade", name: "IROFAÇADE",
    image_url: "/products/irofacade.webp", image_width: 1020, image_height: 1000,
    accent: "#E5DDD0", kind: "facade", finish: "matte", badge: "bestSeller",
    sizes: ["20 kg"],
    model_url: "/3d-products/IROFACADE.glb", model_photo_url: "/products/irofacade.webp",
    coverage_m2: 8, touch_dry_min: 30, recoat_hours: 4, coats: 2,
    density: "1.50 ± 0.05 kg/L", dry_extract: "64 % ± 2", voc: "< 40 g/L",
    coverage_range: "6 – 8 m²/kg", temperature: "+5 °C → +35 °C", sort_order: 10,
  },
  {
    id: "irofacade-elastic", name: "IROFAÇADE ELASTIC",
    image_url: "/products/irofacade.webp", image_width: 1020, image_height: 1000,
    accent: "#DAD2C6", kind: "facade", finish: "satin", badge: "new",
    sizes: ["20 kg"],
    model_url: "/3d-products/IROFACADE.glb", model_photo_url: "/products/irofacade.webp",
    coverage_m2: 5, touch_dry_min: 60, recoat_hours: 12, coats: 2,
    density: "1.35 ± 0.05 kg/L", dry_extract: "65 % ± 2", voc: "< 40 g/L",
    coverage_range: "4 – 5 m²/kg", temperature: "+8 °C → +30 °C", sort_order: 11,
  },
  {
    id: "irofacade-siloxane", name: "IROFAÇADE SILOXANE",
    image_url: "/products/irofacade.webp", image_width: 1020, image_height: 1000,
    accent: "#D3D9D2", kind: "facade", finish: "matte", badge: null,
    sizes: ["20 kg"],
    model_url: "/3d-products/IROFACADE.glb", model_photo_url: "/products/irofacade.webp",
    coverage_m2: 7, touch_dry_min: 45, recoat_hours: 6, coats: 2,
    density: "1.52 ± 0.05 kg/L", dry_extract: "63 % ± 2", voc: "< 35 g/L",
    coverage_range: "6 – 7 m²/kg", temperature: "+5 °C → +30 °C", sort_order: 12,
  },
];

// Product → Category associations
const PRODUCT_CATEGORIES: { product_id: string; category_slug: string }[] = [
  { product_id: "irovella",           category_slug: "interior"      },
  { product_id: "irovella",           category_slug: "professionals" },
  { product_id: "irovella-mat",       category_slug: "interior"      },
  { product_id: "irovella-mat",       category_slug: "ceilings"      },
  { product_id: "irovella-mat",       category_slug: "renovation"    },
  { product_id: "irovella-velours",   category_slug: "interior"      },
  { product_id: "plafonya",           category_slug: "ceilings"      },
  { product_id: "plafonya",           category_slug: "interior"      },
  { product_id: "plafonya",           category_slug: "professionals" },
  { product_id: "plafonya-plus",      category_slug: "ceilings"      },
  { product_id: "fix-one",            category_slug: "renovation"    },
  { product_id: "fix-one",            category_slug: "preparation"   },
  { product_id: "fix-one",            category_slug: "professionals" },
  { product_id: "fix-one-pro",        category_slug: "preparation"   },
  { product_id: "fix-one-pro",        category_slug: "professionals" },
  { product_id: "irocryl-1l",         category_slug: "preparation"   },
  { product_id: "irocryl-1l",         category_slug: "renovation"    },
  { product_id: "irocryl-4l",         category_slug: "preparation"   },
  { product_id: "irocryl-4l",         category_slug: "professionals" },
  { product_id: "irofacade",          category_slug: "exterior"      },
  { product_id: "irofacade",          category_slug: "professionals" },
  { product_id: "irofacade-elastic",  category_slug: "exterior"      },
  { product_id: "irofacade-elastic",  category_slug: "renovation"    },
  { product_id: "irofacade-siloxane", category_slug: "exterior"      },
];

// Translations
type Translation = {
  product_id: string; locale: string; tag: string; tagline: string; description: string;
  about: string[]; binder: string; dilution: string; full_cure: string; resistance: string; shelf_life: string;
};

const TRANSLATIONS: Translation[] = [
  {
    product_id: "irovella", locale: "en",
    tag: "Satin acrylic paint", tagline: "The satin that lives with you.",
    description: "A satin acrylic finish for interior walls: smooth, washable and deep in color.",
    about: [
      "IROVELLA was formulated for rooms that are truly lived in. Its soft satin sheen catches the light without ever looking plastic, and its tight film resists fingerprints, steam and daily scrubbing.",
      "Made in our Algerian factory from selected acrylic resins and pure titanium dioxide, it spreads easily, levels on its own and covers in two coats, even on dark colors.",
    ],
    binder: "Acrylic copolymer in dispersion", dilution: "5 – 10 % water",
    full_cure: "7 to 10 days", resistance: "Wet scrub class 1 (ISO 11998)",
    shelf_life: "24 months in the closed original pack",
  },
  {
    product_id: "irovella", locale: "fr",
    tag: "Peinture acrylique satinée", tagline: "Le satiné qui vit avec vous.",
    description: "Une finition acrylique satinée pour les murs intérieurs : lisse, lessivable et intense.",
    about: [
      "IROVELLA a été formulée pour les pièces vraiment vécues. Son satiné doux accroche la lumière sans jamais faire plastique, et son film serré résiste aux traces de doigts, à la vapeur et aux lavages quotidiens.",
      "Fabriquée dans notre usine algérienne à partir de résines acryliques sélectionnées et de dioxyde de titane pur, elle s'étale facilement, se tend toute seule et couvre en deux couches, même sur les teintes foncées.",
    ],
    binder: "Copolymère acrylique en dispersion", dilution: "5 – 10 % d'eau",
    full_cure: "7 à 10 jours", resistance: "Abrasion humide classe 1 (ISO 11998)",
    shelf_life: "24 mois en emballage d'origine fermé",
  },
  {
    product_id: "irovella-mat", locale: "en",
    tag: "Deep matt acrylic paint", tagline: "Matt that hides everything.",
    description: "A velvety deep matt that erases small wall defects and gives colors a mineral depth.",
    about: [
      "Matt is the most forgiving finish there is: no reflection, no visible roller marks, no shine on uneven plaster. IROVELLA MAT takes that idea further with a dense, chalky film that makes every color look calm.",
      "It is the go-to choice for renovation work, bedrooms and ceilings, wherever a quiet, gallery-like wall is wanted.",
    ],
    binder: "Vinyl-acrylic copolymer", dilution: "5 – 10 % water",
    full_cure: "7 to 10 days", resistance: "Wet scrub class 2 (ISO 11998)",
    shelf_life: "24 months in the closed original pack",
  },
  {
    product_id: "irovella-mat", locale: "fr",
    tag: "Peinture acrylique mate profonde", tagline: "Le mat qui cache tout.",
    description: "Un mat velouté qui efface les petits défauts du mur et donne aux couleurs une profondeur minérale.",
    about: [
      "Le mat est la finition la plus indulgente qui soit : aucun reflet, aucune trace de rouleau, aucune brillance sur un enduit irrégulier. IROVELLA MAT va plus loin avec un film dense et poudré qui rend chaque couleur apaisante.",
      "C'est le choix de référence pour la rénovation, les chambres et les plafonds, partout où l'on veut un mur calme, digne d'une galerie.",
    ],
    binder: "Copolymère vinyl-acrylique", dilution: "5 – 10 % d'eau",
    full_cure: "7 à 10 jours", resistance: "Abrasion humide classe 2 (ISO 11998)",
    shelf_life: "24 mois en emballage d'origine fermé",
  },
  {
    product_id: "irovella-velours", locale: "en",
    tag: "Velvet washable paint", tagline: "The touch of velvet, the strength of satin.",
    description: "Between matt and satin: a soft velvet look that still cleans with a sponge.",
    about: [
      "Hallways, kids' rooms, staircases: the walls that get touched the most deserve a finish that is both beautiful and tough. IROVELLA VELOURS keeps the elegance of a matt wall while accepting water, soap and sponges.",
      "Its ceramic microspheres reinforce the film and give it that unmistakable silky feel under the hand.",
    ],
    binder: "Pure acrylic + ceramic microspheres", dilution: "5 % water max.",
    full_cure: "7 to 10 days", resistance: "Wet scrub class 1 (ISO 11998)",
    shelf_life: "24 months in the closed original pack",
  },
  {
    product_id: "irovella-velours", locale: "fr",
    tag: "Peinture velours lessivable", tagline: "Le toucher du velours, la force du satiné.",
    description: "Entre mat et satiné : un aspect velours tout doux qui se nettoie pourtant à l'éponge.",
    about: [
      "Couloirs, chambres d'enfants, cages d'escalier : les murs les plus touchés méritent une finition à la fois belle et résistante. IROVELLA VELOURS garde l'élégance d'un mur mat tout en acceptant l'eau, le savon et l'éponge.",
      "Ses microsphères céramiques renforcent le film et lui donnent ce toucher soyeux reconnaissable sous la main.",
    ],
    binder: "Acrylique pure + microsphères céramiques", dilution: "5 % d'eau max.",
    full_cure: "7 à 10 jours", resistance: "Abrasion humide classe 1 (ISO 11998)",
    shelf_life: "24 mois en emballage d'origine fermé",
  },
  {
    product_id: "plafonya", locale: "en",
    tag: "Ceiling paint", tagline: "White, from wall to wall.",
    description: "Made for ceilings: high coverage that goes on easily and never drips.",
    about: [
      "Painting above your head is hard work. PLAFONYA was made to make it easier: a thixotropic texture that stays on the roller, no drips on your face, and a long open time that erases overlap marks.",
      "Its deep matt white bounces natural light back into the room, so every space feels taller and brighter.",
    ],
    binder: "Vinyl copolymer in dispersion", dilution: "5 – 15 % water",
    full_cure: "7 days", resistance: "Wet scrub class 3 (ISO 11998)",
    shelf_life: "24 months in the closed original pack",
  },
  {
    product_id: "plafonya", locale: "fr",
    tag: "Peinture spéciale plafond", tagline: "Le blanc, d'un mur à l'autre.",
    description: "Pensée pour les plafonds : haute couverture, facile à appliquer et sans coulures.",
    about: [
      "Peindre au-dessus de sa tête est un vrai effort. PLAFONYA a été conçue pour le faciliter : une texture thixotrope qui reste sur le rouleau, aucune goutte sur le visage et un long temps ouvert qui efface les reprises.",
      "Son blanc mat profond renvoie la lumière naturelle dans la pièce : chaque espace paraît plus haut et plus lumineux.",
    ],
    binder: "Copolymère vinylique en dispersion", dilution: "5 – 15 % d'eau",
    full_cure: "7 jours", resistance: "Abrasion humide classe 3 (ISO 11998)",
    shelf_life: "24 mois en emballage d'origine fermé",
  },
  {
    product_id: "plafonya-plus", locale: "en",
    tag: "Anti-condensation ceiling paint", tagline: "For kitchens and bathrooms that breathe.",
    description: "A breathable ceiling white with an anti-mould film, made for humid rooms.",
    about: [
      "Steam from showers and cooking ends up on the ceiling first. PLAFONYA PLUS uses a micro-porous film that lets moisture escape instead of trapping it, and a protective agent that keeps black spots away.",
      "Same easy application as PLAFONYA, same bright matt white, with years of extra peace of mind.",
    ],
    binder: "Styrene-acrylic copolymer", dilution: "5 – 10 % water",
    full_cure: "7 days", resistance: "Mould resistance, class 0 (ISO 846)",
    shelf_life: "24 months in the closed original pack",
  },
  {
    product_id: "plafonya-plus", locale: "fr",
    tag: "Peinture plafond anti-condensation", tagline: "Pour les cuisines et salles de bain qui respirent.",
    description: "Un blanc plafond respirant au film anti-moisissure, conçu pour les pièces humides.",
    about: [
      "La vapeur de la douche et de la cuisine finit d'abord au plafond. PLAFONYA PLUS utilise un film microporeux qui laisse s'échapper l'humidité au lieu de la piéger, et un agent protecteur qui éloigne les taches noires.",
      "Même application facile que PLAFONYA, même blanc mat lumineux, avec des années de tranquillité en plus.",
    ],
    binder: "Copolymère styrène-acrylique", dilution: "5 – 10 % d'eau",
    full_cure: "7 jours", resistance: "Résistance aux moisissures, classe 0 (ISO 846)",
    shelf_life: "24 mois en emballage d'origine fermé",
  },
  {
    product_id: "fix-one", locale: "en",
    tag: "Water-based acrylic fixer", tagline: "98 % opacity. Zero surprises.",
    description: "A water-based fixer with 98% opacity that prepares every wall for a perfect finish.",
    about: [
      "Every great finish starts underneath. FIX-ONE locks powdery plaster, unifies patched areas and hides old colors in a single coat, so the finishing paint only has to do its job: be beautiful.",
      "Professionals use it to save one finishing coat on every job site. Homeowners use it because it simply makes walls look new again.",
    ],
    binder: "Acrylic resin in dispersion", dilution: "10 – 20 % water",
    full_cure: "48 hours", resistance: "Opacity 98 % (ISO 6504-3)",
    shelf_life: "24 months in the closed original pack",
  },
  {
    product_id: "fix-one", locale: "fr",
    tag: "Fixateur acrylique à base d'eau", tagline: "98 % d'opacité. Zéro surprise.",
    description: "Un fixateur à base d'eau, 98 % d'opacité, qui prépare chaque mur à une finition parfaite.",
    about: [
      "Toute belle finition commence en dessous. FIX-ONE fixe les enduits farineux, unifie les zones rebouchées et masque les anciennes couleurs en une seule couche : la peinture de finition n'a plus qu'à être belle.",
      "Les professionnels l'utilisent pour économiser une couche de finition sur chaque chantier. Les particuliers, parce qu'elle rend tout simplement les murs neufs à nouveau.",
    ],
    binder: "Résine acrylique en dispersion", dilution: "10 – 20 % d'eau",
    full_cure: "48 heures", resistance: "Opacité 98 % (ISO 6504-3)",
    shelf_life: "24 mois en emballage d'origine fermé",
  },
  {
    product_id: "fix-one-pro", locale: "en",
    tag: "Job-site acrylic fixer", tagline: "The big format for big walls.",
    description: "FIX-ONE's formula in a 25 kg job-site pail, tuned for airless spraying.",
    about: [
      "On large projects, time is everything. FIX-ONE PRO keeps the opacity and grip of FIX-ONE, with a rheology tuned for airless machines and a pail sized for a full day of work.",
      "Consistent from one batch to the next, so two pails opened weeks apart give exactly the same result.",
    ],
    binder: "Acrylic resin in dispersion", dilution: "Airless: 5 – 10 % water",
    full_cure: "48 hours", resistance: "Opacity 98 % (ISO 6504-3)",
    shelf_life: "24 months in the closed original pack",
  },
  {
    product_id: "fix-one-pro", locale: "fr",
    tag: "Fixateur acrylique chantier", tagline: "Le grand format pour les grands murs.",
    description: "La formule FIX-ONE en seau chantier de 25 kg, ajustée pour la pulvérisation airless.",
    about: [
      "Sur les grands chantiers, le temps est tout. FIX-ONE PRO garde l'opacité et l'accroche de FIX-ONE, avec une rhéologie ajustée pour les machines airless et un seau dimensionné pour une journée complète.",
      "Constant d'un lot à l'autre : deux seaux ouverts à des semaines d'écart donnent exactement le même résultat.",
    ],
    binder: "Résine acrylique en dispersion", dilution: "Airless : 5 – 10 % d'eau",
    full_cure: "48 heures", resistance: "Opacité 98 % (ISO 6504-3)",
    shelf_life: "24 mois en emballage d'origine fermé",
  },
  {
    product_id: "irocryl-1l", locale: "en",
    tag: "Transparent liquid fixer", tagline: "Small bottle, deep grip.",
    description: "Penetrates deep into the surface to lock it, protect it and help paint hold.",
    about: [
      "Invisible once dry, IROCRYL soaks into porous plaster, old lime washes and chalky surfaces, binding the loose particles together before they can ruin your paint job.",
      "The 1 L format is made for one room or for touch-ups: just dilute, brush on and paint the next day.",
    ],
    binder: "Fine-particle acrylic resin", dilution: "1 part fixer, 3 – 5 parts water",
    full_cure: "12 hours", resistance: "Penetration up to 3 mm",
    shelf_life: "24 months in the closed original pack",
  },
  {
    product_id: "irocryl-1l", locale: "fr",
    tag: "Fixateur liquide transparent", tagline: "Petit flacon, accroche profonde.",
    description: "Pénètre en profondeur pour fixer le support, le protéger et faire tenir la peinture.",
    about: [
      "Invisible une fois sec, IROCRYL pénètre dans les plâtres poreux, les anciens badigeons et les surfaces farineuses, et lie les particules instables avant qu'elles ne gâchent votre peinture.",
      "Le format 1 L est pensé pour une pièce ou pour les retouches : il suffit de diluer, d'appliquer à la brosse et de peindre le lendemain.",
    ],
    binder: "Résine acrylique à particules fines", dilution: "1 volume de fixateur, 3 à 5 volumes d'eau",
    full_cure: "12 heures", resistance: "Pénétration jusqu'à 3 mm",
    shelf_life: "24 mois en emballage d'origine fermé",
  },
  {
    product_id: "irocryl-4l", locale: "en",
    tag: "Transparent liquid fixer", tagline: "Up to 300 m² of solid ground.",
    description: "IROCRYL concentrate in 4 L: one can prepares a whole apartment.",
    about: [
      "Once diluted, a single 4 L can of IROCRYL treats up to 300 m² of porous or powdery walls. It is the most economical way to secure a surface before any PAINTIRO finish.",
      "It also regulates absorption, so the finishing coat dries evenly and keeps a uniform sheen.",
    ],
    binder: "Fine-particle acrylic resin", dilution: "1 part fixer, 3 – 5 parts water",
    full_cure: "12 hours", resistance: "Penetration up to 3 mm",
    shelf_life: "24 months in the closed original pack",
  },
  {
    product_id: "irocryl-4l", locale: "fr",
    tag: "Fixateur liquide transparent", tagline: "Jusqu'à 300 m² de support solide.",
    description: "Le concentré IROCRYL en 4 L : un bidon prépare tout un appartement.",
    about: [
      "Une fois dilué, un seul bidon de 4 L d'IROCRYL traite jusqu'à 300 m² de murs poreux ou farineux. C'est la façon la plus économique de sécuriser un support avant toute finition PAINTIRO.",
      "Il régule aussi l'absorption : la couche de finition sèche de façon homogène et garde un aspect uniforme.",
    ],
    binder: "Résine acrylique à particules fines", dilution: "1 volume de fixateur, 3 à 5 volumes d'eau",
    full_cure: "12 heures", resistance: "Pénétration jusqu'à 3 mm",
    shelf_life: "24 mois en emballage d'origine fermé",
  },
  {
    product_id: "irofacade", locale: "en",
    tag: "High-quality façade paint", tagline: "Built for the Algerian sun.",
    description: "Built for exterior walls: weather resistant, long-lasting color, quick drying.",
    about: [
      "From coastal humidity to Saharan heat, façades in Algeria go through it all. IROFAÇADE combines UV-stable pigments with a pure acrylic binder that stays flexible, so the color holds and the film does not crack.",
      "It is rain-proof one hour after application and repels dirt, keeping buildings clean season after season.",
    ],
    binder: "Pure acrylic resin", dilution: "5 – 10 % water",
    full_cure: "14 days", resistance: "UV class A, W3 permeability (EN 1062)",
    shelf_life: "24 months in the closed original pack",
  },
  {
    product_id: "irofacade", locale: "fr",
    tag: "Peinture spéciale façade", tagline: "Faite pour le soleil algérien.",
    description: "Conçue pour l'extérieur : résiste aux intempéries, couleur durable, séchage rapide.",
    about: [
      "De l'humidité côtière à la chaleur saharienne, les façades en Algérie vivent tout. IROFAÇADE associe des pigments stables aux UV à un liant acrylique pur qui reste souple : la couleur tient et le film ne craquelle pas.",
      "Elle résiste à la pluie une heure après application et repousse les salissures, gardant les bâtiments propres saison après saison.",
    ],
    binder: "Résine acrylique pure", dilution: "5 – 10 % d'eau",
    full_cure: "14 jours", resistance: "UV classe A, perméabilité W3 (EN 1062)",
    shelf_life: "24 mois en emballage d'origine fermé",
  },
  {
    product_id: "irofacade-elastic", locale: "en",
    tag: "Crack-bridging façade coating", tagline: "It stretches. Your walls stay sealed.",
    description: "An elastomeric film that bridges micro-cracks up to 1 mm and keeps rain out.",
    about: [
      "Concrete moves with heat and cold, and every movement opens small cracks where water gets in. IROFAÇADE ELASTIC stretches with the wall instead of breaking, sealing the façade for years.",
      "Ideal for renovating old buildings before cracks become real damage.",
    ],
    binder: "Elastomeric acrylic resin", dilution: "Ready to use",
    full_cure: "14 days", resistance: "Elongation > 200 %, class A3 (EN 1062-7)",
    shelf_life: "24 months in the closed original pack",
  },
  {
    product_id: "irofacade-elastic", locale: "fr",
    tag: "Revêtement façade anti-fissures", tagline: "Il s'étire. Vos murs restent étanches.",
    description: "Un film élastomère qui ponte les microfissures jusqu'à 1 mm et empêche la pluie d'entrer.",
    about: [
      "Le béton bouge avec le chaud et le froid, et chaque mouvement ouvre de petites fissures par où l'eau s'infiltre. IROFAÇADE ELASTIC s'étire avec le mur au lieu de casser, et scelle la façade pendant des années.",
      "Idéal pour rénover les bâtiments anciens avant que les fissures ne deviennent de vrais dégâts.",
    ],
    binder: "Résine acrylique élastomère", dilution: "Prêt à l'emploi",
    full_cure: "14 jours", resistance: "Allongement > 200 %, classe A3 (EN 1062-7)",
    shelf_life: "24 mois en emballage d'origine fermé",
  },
  {
    product_id: "irofacade-siloxane", locale: "en",
    tag: "Water-repellent siloxane paint", tagline: "Rain slides. Walls breathe.",
    description: "A mineral-looking matt façade paint where water beads off like on a leaf.",
    about: [
      "Siloxane resins create a micro-structured surface that water cannot wet: drops bead and roll off, taking dust with them. Yet water vapor from inside still escapes, so walls stay healthy.",
      "Its deep mineral matt suits heritage buildings, stone and traditional plasters.",
    ],
    binder: "Siloxane-modified acrylic", dilution: "5 % water",
    full_cure: "14 days", resistance: "Water absorption W3, permeability V1 (EN 1062)",
    shelf_life: "24 months in the closed original pack",
  },
  {
    product_id: "irofacade-siloxane", locale: "fr",
    tag: "Peinture siloxane hydrofuge", tagline: "La pluie glisse. Le mur respire.",
    description: "Une peinture façade mate d'aspect minéral sur laquelle l'eau perle comme sur une feuille.",
    about: [
      "Les résines siloxanes créent une surface microstructurée que l'eau ne mouille pas : les gouttes perlent et roulent en emportant la poussière. La vapeur d'eau intérieure s'échappe pourtant, et le mur reste sain.",
      "Son mat minéral profond convient aux bâtiments anciens, à la pierre et aux enduits traditionnels.",
    ],
    binder: "Acrylique modifiée siloxane", dilution: "5 % d'eau",
    full_cure: "14 jours", resistance: "Absorption W3, perméabilité V1 (EN 1062)",
    shelf_life: "24 mois en emballage d'origine fermé",
  },
];

// Product highlights
type Highlight = { product_id: string; icon: string; label_en: string; label_fr: string; sort_order: number };
const HIGHLIGHTS: Highlight[] = [
  { product_id: "irovella",           icon: "washable",    label_en: "Washable, class 1",       label_fr: "Lessivable, classe 1",         sort_order: 1 },
  { product_id: "irovella",           icon: "lowOdor",     label_en: "Low odor",                label_fr: "Faible odeur",                 sort_order: 2 },
  { product_id: "irovella",           icon: "coverage",    label_en: "Two-coat coverage",       label_fr: "Couvre en deux couches",       sort_order: 3 },
  { product_id: "irovella",           icon: "sun",         label_en: "Soft satin sheen",        label_fr: "Satiné doux",                  sort_order: 4 },
  { product_id: "irovella-mat",       icon: "layers",      label_en: "Hides defects",           label_fr: "Masque les défauts",           sort_order: 1 },
  { product_id: "irovella-mat",       icon: "coverage",    label_en: "High opacity",            label_fr: "Haute opacité",                sort_order: 2 },
  { product_id: "irovella-mat",       icon: "lowOdor",     label_en: "Low odor",                label_fr: "Faible odeur",                 sort_order: 3 },
  { product_id: "irovella-mat",       icon: "eco",         label_en: "Water-based",             label_fr: "À base d'eau",                 sort_order: 4 },
  { product_id: "irovella-velours",   icon: "washable",    label_en: "Sponge washable",         label_fr: "Lavable à l'éponge",           sort_order: 1 },
  { product_id: "irovella-velours",   icon: "quality",     label_en: "Ceramic reinforced",      label_fr: "Renforcée céramique",          sort_order: 2 },
  { product_id: "irovella-velours",   icon: "sun",         label_en: "Velvet finish",           label_fr: "Finition velours",             sort_order: 3 },
  { product_id: "irovella-velours",   icon: "lowOdor",     label_en: "Low odor",                label_fr: "Faible odeur",                 sort_order: 4 },
  { product_id: "plafonya",           icon: "drop",        label_en: "No drips",                label_fr: "Ne goutte pas",                sort_order: 1 },
  { product_id: "plafonya",           icon: "coverage",    label_en: "High coverage",           label_fr: "Haute couverture",             sort_order: 2 },
  { product_id: "plafonya",           icon: "layers",      label_en: "No overlap marks",        label_fr: "Sans reprises",                sort_order: 3 },
  { product_id: "plafonya",           icon: "sun",         label_en: "Light-reflecting white",  label_fr: "Blanc lumineux",               sort_order: 4 },
  { product_id: "plafonya-plus",      icon: "lowOdor",     label_en: "Anti-mould film",         label_fr: "Film anti-moisissure",         sort_order: 1 },
  { product_id: "plafonya-plus",      icon: "drop",        label_en: "Breathable",              label_fr: "Respirante",                   sort_order: 2 },
  { product_id: "plafonya-plus",      icon: "layers",      label_en: "No overlap marks",        label_fr: "Sans reprises",                sort_order: 3 },
  { product_id: "plafonya-plus",      icon: "eco",         label_en: "Water-based",             label_fr: "À base d'eau",                 sort_order: 4 },
  { product_id: "fix-one",            icon: "coverage",    label_en: "98 % opacity",            label_fr: "98 % d'opacité",               sort_order: 1 },
  { product_id: "fix-one",            icon: "adhesion",    label_en: "Locks the surface",       label_fr: "Fixe le support",              sort_order: 2 },
  { product_id: "fix-one",            icon: "layers",      label_en: "Unifies patches",         label_fr: "Unifie les reprises",          sort_order: 3 },
  { product_id: "fix-one",            icon: "performance", label_en: "Saves one coat",          label_fr: "Économise une couche",         sort_order: 4 },
  { product_id: "fix-one-pro",        icon: "pro",         label_en: "Airless ready",           label_fr: "Prêt pour l'airless",          sort_order: 1 },
  { product_id: "fix-one-pro",        icon: "coverage",    label_en: "98 % opacity",            label_fr: "98 % d'opacité",               sort_order: 2 },
  { product_id: "fix-one-pro",        icon: "quality",     label_en: "Batch consistency",       label_fr: "Constance des lots",           sort_order: 3 },
  { product_id: "fix-one-pro",        icon: "adhesion",    label_en: "Strong grip",             label_fr: "Forte accroche",               sort_order: 4 },
  { product_id: "irocryl-1l",         icon: "drop",        label_en: "Deep penetration",        label_fr: "Pénétration profonde",         sort_order: 1 },
  { product_id: "irocryl-1l",         icon: "adhesion",    label_en: "Maximum adhesion",        label_fr: "Adhérence maximale",           sort_order: 2 },
  { product_id: "irocryl-1l",         icon: "lowOdor",     label_en: "Reinforced protection",   label_fr: "Protection renforcée",         sort_order: 3 },
  { product_id: "irocryl-1l",         icon: "eco",         label_en: "Water-based",             label_fr: "À base d'eau",                 sort_order: 4 },
  { product_id: "irocryl-4l",         icon: "drop",        label_en: "Concentrated",            label_fr: "Concentré",                    sort_order: 1 },
  { product_id: "irocryl-4l",         icon: "adhesion",    label_en: "Maximum adhesion",        label_fr: "Adhérence maximale",           sort_order: 2 },
  { product_id: "irocryl-4l",         icon: "layers",      label_en: "Even absorption",         label_fr: "Absorption régulée",           sort_order: 3 },
  { product_id: "irocryl-4l",         icon: "eco",         label_en: "Water-based",             label_fr: "À base d'eau",                 sort_order: 4 },
  { product_id: "irofacade",          icon: "sun",         label_en: "UV resistant",            label_fr: "Résiste aux UV",               sort_order: 1 },
  { product_id: "irofacade",          icon: "drop",        label_en: "Rain-proof in 1 h",       label_fr: "Hors pluie en 1 h",            sort_order: 2 },
  { product_id: "irofacade",          icon: "longLasting", label_en: "Long-lasting color",      label_fr: "Couleur longue durée",         sort_order: 3 },
  { product_id: "irofacade",          icon: "exterior",    label_en: "Dirt repellent",          label_fr: "Anti-salissures",              sort_order: 4 },
  { product_id: "irofacade-elastic",  icon: "layers",      label_en: "Bridges 1 mm cracks",     label_fr: "Ponte les fissures de 1 mm",   sort_order: 1 },
  { product_id: "irofacade-elastic",  icon: "drop",        label_en: "Waterproof",              label_fr: "Imperméable",                  sort_order: 2 },
  { product_id: "irofacade-elastic",  icon: "sun",         label_en: "UV resistant",            label_fr: "Résiste aux UV",               sort_order: 3 },
  { product_id: "irofacade-elastic",  icon: "longLasting", label_en: "10-year protection",      label_fr: "Protection 10 ans",            sort_order: 4 },
  { product_id: "irofacade-siloxane", icon: "drop",        label_en: "Beading effect",          label_fr: "Effet perlant",                sort_order: 1 },
  { product_id: "irofacade-siloxane", icon: "eco",         label_en: "Breathable",              label_fr: "Respirante",                   sort_order: 2 },
  { product_id: "irofacade-siloxane", icon: "exterior",    label_en: "Self-cleaning",           label_fr: "Autonettoyante",               sort_order: 3 },
  { product_id: "irofacade-siloxane", icon: "sun",         label_en: "Mineral matt",            label_fr: "Mat minéral",                  sort_order: 4 },
];

// Product gallery
const GALLERY: { product_id: string; image_url: string; sort_order: number }[] = [
  { product_id: "irovella",           image_url: "/solutions/interior.webp",     sort_order: 1 },
  { product_id: "irovella",           image_url: "/rooms/living.webp",           sort_order: 2 },
  { product_id: "irovella",           image_url: "/rooms/bedroom.webp",          sort_order: 3 },
  { product_id: "irovella",           image_url: "/rooms/dining.webp",           sort_order: 4 },
  { product_id: "irovella-mat",       image_url: "/rooms/bedroom.webp",          sort_order: 1 },
  { product_id: "irovella-mat",       image_url: "/solutions/renovation.webp",   sort_order: 2 },
  { product_id: "irovella-mat",       image_url: "/rooms/living.webp",           sort_order: 3 },
  { product_id: "irovella-velours",   image_url: "/rooms/dining.webp",           sort_order: 1 },
  { product_id: "irovella-velours",   image_url: "/solutions/interior.webp",     sort_order: 2 },
  { product_id: "irovella-velours",   image_url: "/rooms/bedroom.webp",          sort_order: 3 },
  { product_id: "plafonya",           image_url: "/solutions/ceiling.webp",      sort_order: 1 },
  { product_id: "plafonya",           image_url: "/rooms/living.webp",           sort_order: 2 },
  { product_id: "plafonya",           image_url: "/rooms/dining.webp",           sort_order: 3 },
  { product_id: "plafonya-plus",      image_url: "/solutions/ceiling.webp",      sort_order: 1 },
  { product_id: "plafonya-plus",      image_url: "/rooms/dining.webp",           sort_order: 2 },
  { product_id: "fix-one",            image_url: "/solutions/renovation.webp",   sort_order: 1 },
  { product_id: "fix-one",            image_url: "/solutions/preparation.webp",  sort_order: 2 },
  { product_id: "fix-one",            image_url: "/rooms/living.webp",           sort_order: 3 },
  { product_id: "fix-one-pro",        image_url: "/solutions/professionals.webp",sort_order: 1 },
  { product_id: "fix-one-pro",        image_url: "/solutions/preparation.webp",  sort_order: 2 },
  { product_id: "irocryl-1l",         image_url: "/solutions/preparation.webp",  sort_order: 1 },
  { product_id: "irocryl-1l",         image_url: "/solutions/renovation.webp",   sort_order: 2 },
  { product_id: "irocryl-4l",         image_url: "/solutions/preparation.webp",  sort_order: 1 },
  { product_id: "irocryl-4l",         image_url: "/solutions/professionals.webp",sort_order: 2 },
  { product_id: "irofacade",          image_url: "/solutions/exterior.webp",     sort_order: 1 },
  { product_id: "irofacade",          image_url: "/solutions/professionals.webp",sort_order: 2 },
  { product_id: "irofacade",          image_url: "/solutions/renovation.webp",   sort_order: 3 },
  { product_id: "irofacade-elastic",  image_url: "/solutions/exterior.webp",     sort_order: 1 },
  { product_id: "irofacade-elastic",  image_url: "/solutions/renovation.webp",   sort_order: 2 },
  { product_id: "irofacade-siloxane", image_url: "/solutions/exterior.webp",     sort_order: 1 },
  { product_id: "irofacade-siloxane", image_url: "/solutions/professionals.webp",sort_order: 2 },
];

// Product colors
const PRODUCT_COLORS: { product_id: string; color_code: string }[] = [
  { product_id: "irovella",           color_code: "PT-101" },
  { product_id: "irovella",           color_code: "PT-201" },
  { product_id: "irovella",           color_code: "PT-202" },
  { product_id: "irovella",           color_code: "PT-301" },
  { product_id: "irovella",           color_code: "PT-401" },
  { product_id: "irovella",           color_code: "PT-502" },
  { product_id: "irovella",           color_code: "PT-602" },
  { product_id: "irovella-mat",       color_code: "PT-102" },
  { product_id: "irovella-mat",       color_code: "PT-103" },
  { product_id: "irovella-mat",       color_code: "PT-203" },
  { product_id: "irovella-mat",       color_code: "PT-304" },
  { product_id: "irovella-mat",       color_code: "PT-403" },
  { product_id: "irovella-mat",       color_code: "PT-503" },
  { product_id: "irovella-mat",       color_code: "PT-604" },
  { product_id: "irovella-velours",   color_code: "PT-104" },
  { product_id: "irovella-velours",   color_code: "PT-201" },
  { product_id: "irovella-velours",   color_code: "PT-302" },
  { product_id: "irovella-velours",   color_code: "PT-402" },
  { product_id: "irovella-velours",   color_code: "PT-501" },
  { product_id: "irovella-velours",   color_code: "PT-504" },
  { product_id: "irovella-velours",   color_code: "PT-603" },
  { product_id: "plafonya",           color_code: "PT-101" },
  { product_id: "plafonya",           color_code: "PT-103" },
  { product_id: "plafonya-plus",      color_code: "PT-101" },
  { product_id: "fix-one",            color_code: "PT-101" },
  { product_id: "fix-one-pro",        color_code: "PT-101" },
  { product_id: "irofacade",          color_code: "PT-101" },
  { product_id: "irofacade",          color_code: "PT-201" },
  { product_id: "irofacade",          color_code: "PT-202" },
  { product_id: "irofacade",          color_code: "PT-204" },
  { product_id: "irofacade",          color_code: "PT-301" },
  { product_id: "irofacade",          color_code: "PT-602" },
  { product_id: "irofacade",          color_code: "PT-603" },
  { product_id: "irofacade-elastic",  color_code: "PT-101" },
  { product_id: "irofacade-elastic",  color_code: "PT-203" },
  { product_id: "irofacade-elastic",  color_code: "PT-304" },
  { product_id: "irofacade-elastic",  color_code: "PT-302" },
  { product_id: "irofacade-elastic",  color_code: "PT-602" },
  { product_id: "irofacade-siloxane", color_code: "PT-102" },
  { product_id: "irofacade-siloxane", color_code: "PT-201" },
  { product_id: "irofacade-siloxane", color_code: "PT-204" },
  { product_id: "irofacade-siloxane", color_code: "PT-304" },
  { product_id: "irofacade-siloxane", color_code: "PT-502" },
];

// ---------------------------------------------------------------------------
// Colors
// ---------------------------------------------------------------------------
const COLORS = [
  { code: "PT-101", hex: "#F7F5F0", family: "whites", name_en: "Pure Linen",    name_fr: "Lin pur",           popular: true,  sort_order: 1 },
  { code: "PT-102", hex: "#EFEAE0", family: "whites", name_en: "Soft Cotton",   name_fr: "Coton doux",        popular: false, sort_order: 2 },
  { code: "PT-103", hex: "#E9E6DF", family: "whites", name_en: "Morning Mist",  name_fr: "Brume du matin",    popular: false, sort_order: 3 },
  { code: "PT-104", hex: "#F2EEE3", family: "whites", name_en: "Ivory Veil",    name_fr: "Voile ivoire",      popular: false, sort_order: 4 },
  { code: "PT-201", hex: "#DCCBB2", family: "beiges", name_en: "Desert Sand",   name_fr: "Sable du désert",   popular: true,  sort_order: 1 },
  { code: "PT-202", hex: "#C9B08F", family: "beiges", name_en: "Warm Clay",     name_fr: "Argile chaude",     popular: true,  sort_order: 2 },
  { code: "PT-203", hex: "#E6D8C3", family: "beiges", name_en: "Oat Milk",      name_fr: "Lait d'avoine",     popular: false, sort_order: 3 },
  { code: "PT-204", hex: "#B89B78", family: "beiges", name_en: "Caramel Stone", name_fr: "Pierre caramel",    popular: false, sort_order: 4 },
  { code: "PT-301", hex: "#BDBDBA", family: "greys",  name_en: "Silver Haze",   name_fr: "Brume argent",      popular: true,  sort_order: 1 },
  { code: "PT-302", hex: "#8E8E8B", family: "greys",  name_en: "Urban Stone",   name_fr: "Pierre urbaine",    popular: true,  sort_order: 2 },
  { code: "PT-303", hex: "#5E605F", family: "greys",  name_en: "Graphite",      name_fr: "Graphite",          popular: false, sort_order: 3 },
  { code: "PT-304", hex: "#D6D5D1", family: "greys",  name_en: "Pebble",        name_fr: "Galet",             popular: false, sort_order: 4 },
  { code: "PT-401", hex: "#8BA0B4", family: "blues",  name_en: "Coastal Blue",  name_fr: "Bleu côtier",       popular: true,  sort_order: 1 },
  { code: "PT-402", hex: "#2F3E52", family: "blues",  name_en: "Midnight Navy", name_fr: "Marine minuit",     popular: true,  sort_order: 2 },
  { code: "PT-403", hex: "#B9C8D4", family: "blues",  name_en: "Sky Whisper",   name_fr: "Souffle de ciel",   popular: false, sort_order: 3 },
  { code: "PT-404", hex: "#5C7891", family: "blues",  name_en: "Harbor",        name_fr: "Port",              popular: false, sort_order: 4 },
  { code: "PT-501", hex: "#33463D", family: "greens", name_en: "Forest Deep",   name_fr: "Forêt profonde",    popular: true,  sort_order: 1 },
  { code: "PT-502", hex: "#9DAA94", family: "greens", name_en: "Sage Leaf",     name_fr: "Feuille de sauge",  popular: false, sort_order: 2 },
  { code: "PT-503", hex: "#C5CDBA", family: "greens", name_en: "Mint Cream",    name_fr: "Crème menthe",      popular: false, sort_order: 3 },
  { code: "PT-504", hex: "#66755F", family: "greens", name_en: "Olive Grove",   name_fr: "Oliveraie",         popular: false, sort_order: 4 },
  { code: "PT-601", hex: "#E8372C", family: "reds",   name_en: "PAINTIRO Red",  name_fr: "Rouge PAINTIRO",    popular: false, sort_order: 1 },
  { code: "PT-602", hex: "#A8483A", family: "reds",   name_en: "Terracotta",    name_fr: "Terre cuite",       popular: false, sort_order: 2 },
  { code: "PT-603", hex: "#7A3B31", family: "reds",   name_en: "Brick House",   name_fr: "Brique",            popular: false, sort_order: 3 },
  { code: "PT-604", hex: "#D89A86", family: "reds",   name_en: "Clay Blush",    name_fr: "Argile rosée",      popular: false, sort_order: 4 },
];

// ---------------------------------------------------------------------------
// Articles
// ---------------------------------------------------------------------------
const ARTICLES = [
  {
    slug: "how-to-choose-paint-finish",
    cover_url: "/frames/frame_0001.webp",
    published_at: "2026-10-02T00:00:00Z",
    tag_en: "Tips & guides", tag_fr: "Conseils",
    title_en: "How to choose the right paint finish",
    title_fr: "Bien choisir la finition de sa peinture",
    body_en: null, body_fr: null,
  },
  {
    slug: "colors-shaping-interiors",
    cover_url: "/frames/frame_0140.webp",
    published_at: "2026-09-24T00:00:00Z",
    tag_en: "Inspiration", tag_fr: "Inspiration",
    title_en: "The colors shaping interiors this season",
    title_fr: "Les couleurs qui font les intérieurs de la saison",
    body_en: null, body_fr: null,
  },
  {
    slug: "exterior-painting-tips",
    cover_url: "/frames/frame_0150.webp",
    published_at: "2026-09-15T00:00:00Z",
    tag_en: "Projects", tag_fr: "Projets",
    title_en: "Exterior painting tips for long-lasting results",
    title_fr: "Peindre une façade pour qu'elle dure",
    body_en: null, body_fr: null,
  },
  {
    slug: "why-a-fixer-changes-everything",
    cover_url: "/frames/frame_0058.webp",
    published_at: "2026-09-06T00:00:00Z",
    tag_en: "Products", tag_fr: "Produits",
    title_en: "Why a fixer changes everything",
    title_fr: "Pourquoi un fixateur change tout",
    body_en: null, body_fr: null,
  },
  {
    slug: "preparing-powdery-walls",
    cover_url: "/frames/frame_0110.webp",
    published_at: "2026-08-28T00:00:00Z",
    tag_en: "Tips & guides", tag_fr: "Conseils",
    title_en: "Preparing powdery walls before painting",
    title_fr: "Préparer un mur farineux avant de peindre",
    body_en: null, body_fr: null,
  },
  {
    slug: "painting-a-ceiling-without-drips",
    cover_url: "/frames/frame_0033.webp",
    published_at: "2026-08-19T00:00:00Z",
    tag_en: "Projects", tag_fr: "Projets",
    title_en: "Painting a ceiling without drips",
    title_fr: "Peindre un plafond sans coulures",
    body_en: null, body_fr: null,
  },
];

// ---------------------------------------------------------------------------
// Distributors
// ---------------------------------------------------------------------------
const DISTRIBUTORS = [
  { id: "alg-1", wilaya: 16, name: "PAINTIRO Showroom Alger",         city: "Alger",        address: "Centre-ville, Alger",        phone: null, type: "showroom",     lat: 36.7372,  lng: 3.0866  },
  { id: "alg-2", wilaya: 16, name: "Distributeur agréé PAINTIRO",     city: "Bab Ezzouar",  address: "Bab Ezzouar, Alger",         phone: null, type: "distributor",  lat: 36.7211,  lng: 3.1819  },
  { id: "alg-3", wilaya: 16, name: "Point de vente PAINTIRO",         city: "Chéraga",      address: "Chéraga, Alger",             phone: null, type: "store",        lat: 36.7639,  lng: 2.9566  },
  { id: "bli-1", wilaya: 9,  name: "Distributeur agréé PAINTIRO",     city: "Blida",        address: "Centre-ville, Blida",        phone: null, type: "distributor",  lat: 36.4731,  lng: 2.8277  },
  { id: "bou-1", wilaya: 35, name: "Point de vente PAINTIRO",         city: "Boumerdès",    address: "Centre-ville, Boumerdès",    phone: null, type: "store",        lat: 36.7664,  lng: 3.4777  },
  { id: "tiz-1", wilaya: 15, name: "Distributeur agréé PAINTIRO",     city: "Tizi Ouzou",   address: "Centre-ville, Tizi Ouzou",   phone: null, type: "distributor",  lat: 36.7169,  lng: 4.0458  },
  { id: "bej-1", wilaya: 6,  name: "Point de vente PAINTIRO",         city: "Béjaïa",       address: "Centre-ville, Béjaïa",       phone: null, type: "store",        lat: 36.7508,  lng: 5.0564  },
  { id: "set-1", wilaya: 19, name: "Distributeur agréé PAINTIRO",     city: "Sétif",        address: "Centre-ville, Sétif",        phone: null, type: "distributor",  lat: 36.1908,  lng: 5.4136  },
  { id: "set-2", wilaya: 19, name: "Point de vente PAINTIRO",         city: "El Eulma",     address: "El Eulma, Sétif",            phone: null, type: "store",        lat: 36.1538,  lng: 5.6886  },
  { id: "con-1", wilaya: 25, name: "PAINTIRO Showroom Constantine",   city: "Constantine",  address: "Centre-ville, Constantine",  phone: null, type: "showroom",     lat: 36.3650,  lng: 6.6147  },
  { id: "ann-1", wilaya: 23, name: "Distributeur agréé PAINTIRO",     city: "Annaba",       address: "Centre-ville, Annaba",       phone: null, type: "distributor",  lat: 36.9000,  lng: 7.7667  },
  { id: "bat-1", wilaya: 5,  name: "Point de vente PAINTIRO",         city: "Batna",        address: "Centre-ville, Batna",        phone: null, type: "store",        lat: 35.5553,  lng: 6.1741  },
  { id: "ora-1", wilaya: 31, name: "PAINTIRO Showroom Oran",          city: "Oran",         address: "Centre-ville, Oran",         phone: null, type: "showroom",     lat: 35.6969,  lng: -0.6331 },
  { id: "ora-2", wilaya: 31, name: "Distributeur agréé PAINTIRO",     city: "Bir El Djir",  address: "Bir El Djir, Oran",          phone: null, type: "distributor",  lat: 35.7306,  lng: -0.5547 },
  { id: "tle-1", wilaya: 13, name: "Point de vente PAINTIRO",         city: "Tlemcen",      address: "Centre-ville, Tlemcen",      phone: null, type: "store",        lat: 34.8828,  lng: -1.3156 },
  { id: "chl-1", wilaya: 2,  name: "Distributeur agréé PAINTIRO",     city: "Chlef",        address: "Centre-ville, Chlef",        phone: null, type: "distributor",  lat: 36.1647,  lng: 1.3317  },
  { id: "bis-1", wilaya: 7,  name: "Point de vente PAINTIRO",         city: "Biskra",       address: "Centre-ville, Biskra",       phone: null, type: "store",        lat: 34.8500,  lng: 5.7333  },
  { id: "gha-1", wilaya: 47, name: "Distributeur agréé PAINTIRO",     city: "Ghardaïa",     address: "Centre-ville, Ghardaïa",     phone: null, type: "distributor",  lat: 32.4903,  lng: 3.6736  },
  { id: "oua-1", wilaya: 30, name: "Point de vente PAINTIRO",         city: "Ouargla",      address: "Centre-ville, Ouargla",      phone: null, type: "store",        lat: 31.9494,  lng: 5.3242  },
];

// ---------------------------------------------------------------------------
// Seed runner
// ---------------------------------------------------------------------------
async function seed() {
  console.log("🌱 Seeding PAINTIRO database...\n");

  // Categories
  console.log("→ categories");
  for (const c of CATEGORIES) {
    await sql`
      INSERT INTO categories (slug, icon, sort_order, image_url, featured_product_id,
        title_en, title_fr, text_en, text_fr, details_en, details_fr)
      VALUES (${c.slug}, ${c.icon}, ${c.sort_order}, ${c.image_url}, ${c.featured_product_id},
        ${c.title_en}, ${c.title_fr}, ${c.text_en ?? null}, ${c.text_fr ?? null},
        ${c.details_en ?? null}, ${c.details_fr ?? null})
      ON CONFLICT (slug) DO UPDATE SET
        icon = EXCLUDED.icon, sort_order = EXCLUDED.sort_order,
        image_url = EXCLUDED.image_url, featured_product_id = EXCLUDED.featured_product_id,
        title_en = EXCLUDED.title_en, title_fr = EXCLUDED.title_fr,
        text_en = EXCLUDED.text_en, text_fr = EXCLUDED.text_fr,
        details_en = EXCLUDED.details_en, details_fr = EXCLUDED.details_fr
    `;
  }

  // Colors (insert before products so FK works)
  console.log("→ colors");
  for (const c of COLORS) {
    await sql`
      INSERT INTO colors (code, hex, family, name_en, name_fr, popular, sort_order)
      VALUES (${c.code}, ${c.hex}, ${c.family}, ${c.name_en}, ${c.name_fr}, ${c.popular}, ${c.sort_order})
      ON CONFLICT (code) DO UPDATE SET
        hex = EXCLUDED.hex, name_en = EXCLUDED.name_en, name_fr = EXCLUDED.name_fr,
        popular = EXCLUDED.popular
    `;
  }

  // Products
  console.log("→ products");
  for (const p of PRODUCTS) {
    await sql`
      INSERT INTO products (
        id, name, image_url, image_width, image_height, accent, kind, finish, badge,
        sizes, model_url, model_photo_url, coverage_m2, touch_dry_min, recoat_hours, coats,
        density, dry_extract, voc, coverage_range, temperature, sort_order
      ) VALUES (
        ${p.id}, ${p.name}, ${p.image_url}, ${p.image_width}, ${p.image_height},
        ${p.accent}, ${p.kind}, ${p.finish}, ${p.badge},
        ${p.sizes}, ${p.model_url}, ${p.model_photo_url},
        ${p.coverage_m2}, ${p.touch_dry_min}, ${p.recoat_hours}, ${p.coats},
        ${p.density}, ${p.dry_extract}, ${p.voc}, ${p.coverage_range}, ${p.temperature},
        ${p.sort_order}
      )
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name, accent = EXCLUDED.accent, badge = EXCLUDED.badge,
        sizes = EXCLUDED.sizes, sort_order = EXCLUDED.sort_order, updated_at = NOW()
    `;
  }

  // Product → Category
  console.log("→ product_categories");
  await sql`DELETE FROM product_categories`;
  for (const pc of PRODUCT_CATEGORIES) {
    await sql`
      INSERT INTO product_categories (product_id, category_slug)
      VALUES (${pc.product_id}, ${pc.category_slug})
      ON CONFLICT DO NOTHING
    `;
  }

  // Translations
  console.log("→ product_translations");
  for (const t of TRANSLATIONS) {
    await sql`
      INSERT INTO product_translations (
        product_id, locale, tag, tagline, description, about,
        binder, dilution, full_cure, resistance, shelf_life
      ) VALUES (
        ${t.product_id}, ${t.locale}, ${t.tag}, ${t.tagline}, ${t.description},
        ${JSON.stringify(t.about)},
        ${t.binder}, ${t.dilution}, ${t.full_cure}, ${t.resistance}, ${t.shelf_life}
      )
      ON CONFLICT (product_id, locale) DO UPDATE SET
        tag = EXCLUDED.tag, tagline = EXCLUDED.tagline, description = EXCLUDED.description,
        about = EXCLUDED.about, binder = EXCLUDED.binder, dilution = EXCLUDED.dilution,
        full_cure = EXCLUDED.full_cure, resistance = EXCLUDED.resistance,
        shelf_life = EXCLUDED.shelf_life
    `;
  }

  // Highlights
  console.log("→ product_highlights");
  await sql`DELETE FROM product_highlights`;
  for (const h of HIGHLIGHTS) {
    await sql`
      INSERT INTO product_highlights (product_id, icon, label_en, label_fr, sort_order)
      VALUES (${h.product_id}, ${h.icon}, ${h.label_en}, ${h.label_fr}, ${h.sort_order})
    `;
  }

  // Gallery
  console.log("→ product_gallery");
  await sql`DELETE FROM product_gallery`;
  for (const g of GALLERY) {
    await sql`
      INSERT INTO product_gallery (product_id, image_url, sort_order)
      VALUES (${g.product_id}, ${g.image_url}, ${g.sort_order})
    `;
  }

  // Product colors
  console.log("→ product_colors");
  await sql`DELETE FROM product_colors`;
  for (const pc of PRODUCT_COLORS) {
    await sql`
      INSERT INTO product_colors (product_id, color_code)
      VALUES (${pc.product_id}, ${pc.color_code})
      ON CONFLICT DO NOTHING
    `;
  }

  // Articles
  console.log("→ articles");
  for (const a of ARTICLES) {
    await sql`
      INSERT INTO articles (slug, cover_url, published_at, tag_en, tag_fr, title_en, title_fr, body_en, body_fr)
      VALUES (${a.slug}, ${a.cover_url}, ${a.published_at}, ${a.tag_en}, ${a.tag_fr},
        ${a.title_en}, ${a.title_fr}, ${a.body_en}, ${a.body_fr})
      ON CONFLICT (slug) DO UPDATE SET
        cover_url = EXCLUDED.cover_url, tag_en = EXCLUDED.tag_en, tag_fr = EXCLUDED.tag_fr,
        title_en = EXCLUDED.title_en, title_fr = EXCLUDED.title_fr,
        published_at = EXCLUDED.published_at
    `;
  }

  // Distributors
  console.log("→ distributors");
  for (const d of DISTRIBUTORS) {
    await sql`
      INSERT INTO distributors (id, wilaya, name, city, address, phone, type, lat, lng)
      VALUES (${d.id}, ${d.wilaya}, ${d.name}, ${d.city}, ${d.address},
        ${d.phone}, ${d.type}, ${d.lat}, ${d.lng})
      ON CONFLICT (id) DO UPDATE SET
        wilaya = EXCLUDED.wilaya, name = EXCLUDED.name, city = EXCLUDED.city,
        address = EXCLUDED.address, phone = EXCLUDED.phone, type = EXCLUDED.type,
        lat = EXCLUDED.lat, lng = EXCLUDED.lng
    `;
  }

  console.log("\n✅ Seed complete.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
