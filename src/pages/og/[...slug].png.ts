import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import sharp from "sharp";

// 1200x630 PNG social previews for every blog, docs and guide page, plus
// /og/default.png (logo) for everything else. The font ships in src/assets because
// the build machine may have none installed.
interface Card {
  title?: string;
  label?: string;
  color: string;
}

const BRAND = "#22a7e8";

const categories: Record<string, [label: string, color: string]> = {
  "post-quantum": ["Architecture", "#a78bfa"],
  compliance: ["Compliance", "#38bdf8"],
  comparison: ["Comparison", "#2dd4bf"],
  fundamentals: ["Fundamentals", "#fbbf24"],
  technical: ["Technical", "#f472b6"],
  industry: ["Industry", "#94a3b8"],
};

export async function getStaticPaths() {
  const blog = await getCollection("blog", ({ data }) => !data.draft);
  const docs = await getCollection("docs");
  const guide = await getCollection("guide");
  const page = (slug: string, card: Card) => ({ params: { slug }, props: card });
  return [
    page("default", { color: BRAND }),
    ...blog.map((p) => {
      const [label, color] = categories[p.data.category];
      return page(p.id, { title: p.data.title, label, color });
    }),
    ...docs.map((p) => page(`docs-${p.id}`, { title: p.data.title, label: "Docs", color: BRAND })),
    ...guide.map((p) => page(`guide-${p.id}`, { title: p.data.title, label: "User guide", color: BRAND })),
  ];
}

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const text = (value: string, size: number, color: string, box: { width?: number; height?: number } = {}) =>
  sharp({
    text: {
      text: `<span foreground="${color}">${escape(value)}</span>`,
      font: `QZ Work Sans ${size}`,
      fontfile: "src/assets/og-font.ttf",
      rgba: true,
      dpi: 72,
      ...box,
    },
  }).png().toBuffer();

export const GET: APIRoute<Card> = async ({ props }) => {
  const { title, label, color } = props;
  const background = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <defs>
      <radialGradient id="a" cx="88%" cy="8%" r="70%">
        <stop offset="0%" stop-color="${color}" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1200" height="630" fill="#0b0e14"/>
    <rect width="1200" height="630" fill="url(#a)"/>
  </svg>`;
  const logo = (size: number) => sharp("public/logo.png").resize(size).toBuffer();

  const layers =
    title && label
      ? [
          { input: await logo(64), left: 72, top: 64 },
          { input: await text("QuickZTNA", 34, "#ffffff"), left: 154, top: 80 },
          { input: await text(label, 26, color), left: 72, top: 196 },
          { input: await text(title, 62, "#ffffff", { width: 1040 }), left: 72, top: 250 },
          { input: await text("www.quickztna.com", 24, "#9ca3af"), left: 72, top: 548 },
        ]
      : [
          { input: await logo(220), left: 490, top: 120 },
          { input: await text("QuickZTNA", 76, "#ffffff"), left: 404, top: 392 },
          { input: await text("Zero Trust Network Access", 32, "#9ca3af"), left: 402, top: 494 },
        ];

  const png = await sharp(Buffer.from(background)).composite(layers).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
