export const CHECKS = [
  { key: "photo",      label: "Photo",      tab: "media" },
  { key: "en",         label: "EN",         tab: "content" },
  { key: "fr",         label: "FR",         tab: "content" },
  { key: "highlights", label: "Highlights", tab: "highlights" },
  { key: "steps",      label: "Steps",      tab: "steps" },
  { key: "category",   label: "Category",   tab: "core" },
] as const;

export type CheckKey = (typeof CHECKS)[number]["key"];

export type CatalogItem = {
  id: string;
  name: string;
  kind: string;
  finish: string;
  badge: string | null;
  image: string | null;
  sizes: string[];
  coverage: number | null;
  coats: number | null;
  categories: string[];
  checks: Record<CheckKey, boolean>;
  done: number;
};

export const KIND_LABELS: Record<string, string> = {
  interior: "Interior", exterior: "Exterior", ceiling: "Ceilings", fixer: "Fixers",
  primer: "Primers", facade: "Façades", special: "Special",
};

export const kindLabel = (kind: string) => KIND_LABELS[kind] ?? kind.charAt(0).toUpperCase() + kind.slice(1);
