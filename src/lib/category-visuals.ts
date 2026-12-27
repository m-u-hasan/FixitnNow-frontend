// Category names are created by admins and can be anything, so we map
// keywords to one of our local line illustrations. Unknown categories fall
// back to the general home-repair drawing.

type IllustrationKey =
  | "electrical"
  | "plumbing"
  | "tiles"
  | "cleaning"
  | "painting"
  | "carpentry"
  | "appliance"
  | "general";

const RULES: { keywords: string[]; key: IllustrationKey }[] = [
  { keywords: ["electric", "wiring", "fan", "light", "switch"], key: "electrical" },
  { keywords: ["plumb", "pipe", "water", "tap", "leak"], key: "plumbing" },
  { keywords: ["tile", "floor", "marble", "mosaic"], key: "tiles" },
  { keywords: ["clean", "maid", "housekeep", "wash"], key: "cleaning" },
  { keywords: ["paint", "wall", "finish"], key: "painting" },
  { keywords: ["carpent", "wood", "furniture", "door", "cabinet"], key: "carpentry" },
  { keywords: ["appliance", "ac", "air condition", "fridge", "oven", "washing machine"], key: "appliance" },
];

export function getCategoryIllustrationKey(name?: string | null): IllustrationKey {
  const normalized = (name ?? "").toLowerCase();
  const match = RULES.find((rule) =>
    rule.keywords.some((keyword) => normalized.includes(keyword)),
  );
  return match?.key ?? "general";
}

export function getCategoryIllustration(name?: string | null) {
  const key = getCategoryIllustrationKey(name);
  return {
    src: `/illustrations/${key}.svg`,
    alt: name ? `${name} service illustration` : "Home service illustration",
  };
}
