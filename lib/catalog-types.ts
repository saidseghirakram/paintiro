/**
 * Catalog types and pure utilities — NO server imports.
 * Safe to import from "use client" components.
 */
import type { IconName } from "@/components/ui/Icon";
import type { BadgeKey } from "./products";

export const CATEGORY_SLUGS = [
  "interior",
  "exterior",
  "ceilings",
  "renovation",
  "preparation",
  "professionals",
] as const;
export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

export function isCategorySlug(value: string): value is CategorySlug {
  return (CATEGORY_SLUGS as readonly string[]).includes(value);
}

export const PRODUCT_IDS = [
  "irovella", "irovella-mat", "irovella-velours",
  "plafonya", "plafonya-plus",
  "fix-one", "fix-one-pro",
  "irocryl-1l", "irocryl-4l",
  "irofacade", "irofacade-elastic", "irofacade-siloxane",
];

type Finish = "matte" | "satin" | "velvet" | "transparent";

export type ProductCard = {
  id: string;
  name: string;
  image: string;
  width: number;
  height: number;
  accent: string;
  badge?: BadgeKey;
  tag: string;
  tagline: string;
  description: string;
  highlights: { icon: IconName; label: string }[];
  finish: Finish;
  finishLabel: string;
  sizes: string[];
  coverage: number;
  coverageUnit: string;
  colors: string[];
};

export type SpecRow = { label: string; value: string };

export type ProductDetail = ProductCard & {
  about: string[];
  figures: { coverage: number; touchDry: number; recoat: number; coats: number };
  specGroups: { title: string; rows: SpecRow[] }[];
  steps: { title: string; text: string }[];
  gallery: string[];
  categories: CategorySlug[];
  model: { url: string; photo: string } | null;
};
