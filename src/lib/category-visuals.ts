import {
  Droplets,
  Hammer,
  Layers,
  PaintRoller,
  Plug,
  Sparkles,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";

type CategoryKey =
  | "electrical"
  | "plumbing"
  | "tiles"
  | "cleaning"
  | "painting"
  | "carpentry"
  | "appliance"
  | "general";

type CategoryImage = {
  image: string;
  alt: string;
};

export type CategoryVisual = {
  key: CategoryKey;
  icon: LucideIcon;
  image: string;
  alt: string;
  ink: string;
  accent: string;
  bg: string;
  border: string;
  overlay: string;
  variants: CategoryImage[];
};

export const HERO_IMAGE: CategoryImage = {
  image: "/images/categories/electrical.jpg",
  alt: "Electrician repairing a wall fixture",
};

const RULES: { keywords: string[]; key: CategoryKey }[] = [
  {
    keywords: ["electric", "wiring", "wire", "fan", "light", "switch", "socket"],
    key: "electrical",
  },
  {
    keywords: ["plumb", "pipe", "water", "tap", "leak", "sink", "faucet", "drain"],
    key: "plumbing",
  },
  {
    keywords: ["tile", "floor", "marble", "mosaic"],
    key: "tiles",
  },
  {
    keywords: [
      "appliance",
      "air condition",
      "aircon",
      "fridge",
      "refrigerator",
      "oven",
      "washing machine",
      "microwave",
      "hvac",
    ],
    key: "appliance",
  },
  {
    keywords: ["clean", "maid", "housekeep", "mop", "sanit", "wash"],
    key: "cleaning",
  },
  {
    keywords: ["paint", "wall", "finish"],
    key: "painting",
  },
  {
    keywords: ["carpent", "wood", "furniture", "door", "cabinet"],
    key: "carpentry",
  },
];

const VISUALS: Record<CategoryKey, CategoryVisual> = {
  electrical: {
    key: "electrical",
    icon: Zap,
    image: "/images/categories/electrical-light.jpg",
    alt: "Glowing filament light bulb",
    ink: "#854d0e",
    accent: "#a16207",
    bg: "#fef9c3",
    border: "#fef08a",
    overlay:
      "linear-gradient(135deg, rgba(133,77,14,0.74) 0%, rgba(133,77,14,0.08) 52%, rgba(20,18,16,0.32) 100%)",
    variants: [
      {
        image: "/images/categories/electrical-lights.jpg",
        alt: "Two warm pendant light bulbs",
      },
      {
        image: "/images/categories/electrical-lamp.jpg",
        alt: "Warm table lamps in a cosy room",
      },
    ],
  },
  plumbing: {
    key: "plumbing",
    icon: Droplets,
    image: "/images/categories/plumbing.jpg",
    alt: "Chrome tap over a bathroom sink",
    ink: "#075985",
    accent: "#0369a1",
    bg: "#e0f2fe",
    border: "#bae6fd",
    overlay:
      "linear-gradient(135deg, rgba(7,89,133,0.72) 0%, rgba(7,89,133,0.08) 52%, rgba(20,18,16,0.32) 100%)",
    variants: [
      {
        image: "/images/categories/plumbing-kitchen.jpg",
        alt: "Bright kitchen with a stainless steel sink and tap",
      },
      {
        image: "/images/categories/plumbing-bathroom.jpg",
        alt: "Modern bathroom basin with chrome fittings",
      },
      {
        image: "/images/categories/plumbing-drainage.jpg",
        alt: "Stack of teal drainage pipes",
      },
      {
        image: "/images/categories/plumbing-antique.jpg",
        alt: "Vintage bathroom with a freestanding bathtub",
      },
      {
        image: "/images/categories/plumbing-sink2.jpg",
        alt: "Sunlit kitchen sink with brass taps",
      },
    ],
  },
  tiles: {
    key: "tiles",
    icon: Layers,
    image: "/images/categories/tiles.jpg",
    alt: "Colourful mosaic wall tiles",
    ink: "#9f1239",
    accent: "#be123c",
    bg: "#ffe4e6",
    border: "#fecdd3",
    overlay:
      "linear-gradient(135deg, rgba(159,18,57,0.70) 0%, rgba(159,18,57,0.08) 52%, rgba(20,18,16,0.32) 100%)",
    variants: [
      {
        image: "/images/categories/tiles-floor.jpg",
        alt: "Sunlit tiled floor with a geometric pattern",
      },
      {
        image: "/images/categories/tiles-hallway.jpg",
        alt: "White tiled hallway with glass doors",
      },
    ],
  },
  cleaning: {
    key: "cleaning",
    icon: Sparkles,
    image: "/images/categories/cleaning.jpg",
    alt: "Freshly mopped wooden floor",
    ink: "#166534",
    accent: "#15803d",
    bg: "#dcfce7",
    border: "#bbf7d0",
    overlay:
      "linear-gradient(135deg, rgba(22,101,52,0.72) 0%, rgba(22,101,52,0.08) 52%, rgba(20,18,16,0.32) 100%)",
    variants: [
      {
        image: "/images/categories/cleaning-dishes.jpg",
        alt: "Hands washing dishes at a kitchen sink",
      },
      {
        image: "/images/categories/cleaning-windows.jpg",
        alt: "Workers cleaning the windows of a modern building",
      },
    ],
  },
  painting: {
    key: "painting",
    icon: PaintRoller,
    image: "/images/categories/painting.jpg",
    alt: "Paint roller applying deep blue paint to a wall",
    ink: "#5b21b6",
    accent: "#6d28d9",
    bg: "#ede9fe",
    border: "#ddd6fe",
    overlay:
      "linear-gradient(135deg, rgba(91,33,182,0.72) 0%, rgba(91,33,182,0.08) 52%, rgba(20,18,16,0.32) 100%)",
    variants: [
      {
        image: "/images/categories/painting-brush.jpg",
        alt: "Paintbrush blending blue and yellow paint",
      },
    ],
  },
  carpentry: {
    key: "carpentry",
    icon: Hammer,
    image: "/images/categories/carpentry.jpg",
    alt: "Carpenter shaping timber by hand",
    ink: "#9a3412",
    accent: "#c2410c",
    bg: "#ffedd5",
    border: "#fed7aa",
    overlay:
      "linear-gradient(135deg, rgba(154,52,18,0.72) 0%, rgba(154,52,18,0.08) 52%, rgba(20,18,16,0.32) 100%)",
    variants: [
      {
        image: "/images/categories/carpentry-jigsaw.jpg",
        alt: "Jigsaw cutting a timber board",
      },
    ],
  },
  appliance: {
    key: "appliance",
    icon: Plug,
    image: "/images/categories/appliance.jpg",
    alt: "Technician loading a washing machine",
    ink: "#3730a3",
    accent: "#4338ca",
    bg: "#e0e7ff",
    border: "#c7d2fe",
    overlay:
      "linear-gradient(135deg, rgba(55,48,163,0.72) 0%, rgba(55,48,163,0.08) 52%, rgba(20,18,16,0.32) 100%)",
    variants: [
      {
        image: "/images/categories/appliance-washer.jpg",
        alt: "Close-up of a washing machine control panel",
      },
    ],
  },
  general: {
    key: "general",
    icon: Wrench,
    image: "/images/categories/general.jpg",
    alt: "Hammer and screwdrivers on a workbench",
    ink: "#0f5b4c",
    accent: "#0f5b4c",
    bg: "#e9f2ef",
    border: "#a8cfc4",
    overlay:
      "linear-gradient(135deg, rgba(15,91,76,0.72) 0%, rgba(15,91,76,0.08) 52%, rgba(20,18,16,0.32) 100%)",
    variants: [
      {
        image: "/images/categories/general-tools.jpg",
        alt: "Wooden-handled screwdrivers and a hammer",
      },
      {
        image: "/images/categories/general-hammer.jpg",
        alt: "Close-up of a claw hammer",
      },
    ],
  },
};

const ELECTRICIAN_VISUAL: CategoryVisual = {
  ...VISUALS.electrical,
  image: "/images/categories/electrician.jpg",
  alt: "Electrician in uniform preparing for a job",
  ink: "#0f5b4c",
  accent: "#0f5b4c",
  bg: "#e9f2ef",
  border: "#a8cfc4",
  overlay:
    "linear-gradient(135deg, rgba(15,91,76,0.72) 0%, rgba(15,91,76,0.08) 52%, rgba(20,18,16,0.32) 100%)",
};

function hashSeed(seed: string, count: number) {
  let sum = 0;
  for (let index = 0; index < seed.length; index += 1) {
    sum += seed.charCodeAt(index);
  }
  return sum % count;
}

export function getCategoryVisual(
  name?: string | null,
  seed?: string | null,
): CategoryVisual {
  const normalized = (name ?? "").toLowerCase();
  const match = RULES.find((rule) =>
    rule.keywords.some((keyword) => normalized.includes(keyword)),
  );
  const base =
    normalized.trim() === "electrician"
      ? ELECTRICIAN_VISUAL
      : VISUALS[match?.key ?? "general"];

  if (!seed || base.variants.length === 0) {
    return base;
  }

  return { ...base, ...base.variants[hashSeed(seed, base.variants.length)] };
}
