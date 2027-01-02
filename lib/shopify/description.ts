import sanitizeHtml from "sanitize-html";
import type { Product } from "./types";

/**
 * Parses a Shopify product's descriptionHtml (see docs/catalog-standard.md
 * "Description structure") into an intro + named sections, so the page can
 * render real headings/paragraphs/bullets instead of flattening everything
 * into one plain-text blob.
 *
 * Content is written by hand in Shopify admin, so it isn't fully
 * consistent — most products use an <h3> heading per section, but some put
 * "Product dimensions :" in a plain paragraph with no heading. Both are
 * recognized as section boundaries.
 *
 * "TBD" is a placeholder the catalog owner uses for facts not yet
 * confirmed (see catalog-standard.md's "never invent a fact" rule) — it
 * must never reach the page. A section that's entirely "TBD" is dropped
 * outright; a paragraph/list item with a `TBD` fragment inside otherwise
 * real content (e.g. "(plating type TBD)") has just that fragment removed.
 */

export type DescriptionSection = { heading: string; html: string };

export type ParsedDescription = {
  introHtml: string;
  sections: DescriptionSection[];
  /** Plain text, e.g. "Diameter: 13 inches; Height: 10 inches" — undefined when Shopify has none yet. */
  dimensions?: string;
};

const ALLOWED_TAGS = ["p", "h3", "ul", "ol", "li", "strong", "em", "b", "i", "br"];

const BLOCK_RE = /<(h3|p|ul|ol)(?:\s[^>]*)?>[\s\S]*?<\/\1>/gi;
const TAG_RE = /<(h3|p|ul|ol)/i;
const DIMENSIONS_MARKER_RE = /^product dimensions\s*:?\s*$/i;

function sanitize(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {},
    nonTextTags: ["style", "script"],
  });
}

function plainText(html: string): string {
  // sanitize-html drops a stripped <br> with no replacement, which glues
  // the text before it to the text after (e.g. a bolded inline heading
  // like "<strong>What it is</strong><br>A decorative..." becomes
  // "What it isA decorative..."). Turn it into a space first so stripping
  // the rest of the tags can't run two blocks of text together.
  const withBreaksAsSpaces = html.replace(/<br\s*\/?>/gi, " ");
  return sanitizeHtml(withBreaksAsSpaces, { allowedTags: [], allowedAttributes: {} })
    .replace(/\s+/g, " ")
    .trim();
}

function isTbd(text: string): boolean {
  return text.trim().toLowerCase() === "tbd" || text.trim().length === 0;
}

/** Removes "(... TBD ...)" asides and whole TBD-only sentences from one plain-text block. Only applied when the block has no inner tags (every current TBD instance in the catalog is plain text), so this never risks mangling markup. */
function cleanTbdText(text: string): string {
  const noParens = text.replace(/\s*\([^()]*\bTBD\b[^()]*\)/gi, "");
  return noParens
    .split(/(?<=[.!?])\s+/)
    .filter((sentence) => !/\bTBD\b/i.test(sentence))
    .join(" ")
    .replace(/\s+([.,])/g, "$1")
    .trim();
}

/** Re-renders one <p>/<li> block with its inner text TBD-cleaned, or "" if nothing real is left. Blocks containing inner tags (rare, and never TBD-affected today) pass through unchanged. */
function cleanBlock(block: string): string {
  const match = block.match(/^<(p|li)>([\s\S]*)<\/\1>$/i);
  if (!match) return block;
  const [, tag, inner] = match;
  if (TAG_RE.test(inner)) return block; // has nested tags — leave as-is
  const cleaned = cleanTbdText(inner);
  return cleaned ? `<${tag}>${cleaned}</${tag}>` : "";
}

export function parseProductDescription(rawHtml: string): ParsedDescription {
  const clean = sanitize(rawHtml);
  const blocks = clean.match(BLOCK_RE) ?? [];

  const introBlocks: string[] = [];
  const rawSections: { heading: string; blocks: string[] }[] = [];
  let current: { heading: string; blocks: string[] } | null = null;

  for (const block of blocks) {
    const h3Match = block.match(/^<h3>([\s\S]*)<\/h3>$/i);
    if (h3Match) {
      current = { heading: plainText(h3Match[1]), blocks: [] };
      rawSections.push(current);
      continue;
    }

    // Fallback: a lone "Product dimensions :" paragraph acts as a heading
    // for whatever paragraphs follow, when the content has no real <h3>s.
    const pMatch = block.match(/^<p>([\s\S]*)<\/p>$/i);
    if (pMatch && DIMENSIONS_MARKER_RE.test(plainText(pMatch[1]))) {
      current = { heading: "Dimensions", blocks: [] };
      rawSections.push(current);
      continue;
    }

    if (current) current.blocks.push(block);
    else introBlocks.push(block);
  }

  let dimensions: string | undefined;
  const sections: DescriptionSection[] = [];

  for (const section of rawSections) {
    const cleanedBlocks = section.blocks.map(cleanBlock).filter(Boolean);
    const text = plainText(cleanedBlocks.join(" "));

    if (section.heading.toLowerCase() === "dimensions") {
      dimensions = isTbd(text) ? undefined : text;
      continue; // promoted to its own line — not duplicated in the body
    }

    if (isTbd(text)) continue; // nothing real in this section — drop it entirely

    // A space between sibling block tags is visually insignificant once
    // rendered (browsers already put <p>/<ul>/<li> on their own line) —
    // but it matters for plainTextDescription() below, which strips tags
    // and would otherwise run one block straight into the next.
    sections.push({ heading: section.heading, html: cleanedBlocks.join(" ") });
  }

  const introHtml = introBlocks.map(cleanBlock).filter(Boolean).join(" ");

  return { introHtml, sections, dimensions };
}

/** Undoes the entity re-escaping plainText() leaves behind (see below) — decodes exactly once so a caller's own HTML/XML escaping doesn't double it up. */
function decodeResidualEntities(text: string): string {
  return text.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}

/**
 * Flattens the already-TBD-cleaned intro/sections/dimensions (see
 * parseProductDescription above) into one plain-text string — for
 * contexts that need a single description string instead of rendered
 * HTML: product feeds, JSON-LD, and a page's <meta description> fallback
 * (see lib/feeds/product-feed.ts, lib/seo/schema.ts,
 * app/products/[handle]/page.tsx). Unlike Shopify's own flattened
 * `description` field, headings and blocks are never run into the next
 * word, and "TBD" never appears, since this is built from the same
 * structured fields the product page renders.
 *
 * plainText() intentionally leaves &, <, > HTML-escaped in its output
 * (its other callers render that output as real HTML), so this decodes
 * them back to real characters — callers here apply their own escaping
 * (XML, JSON, ...) and would otherwise double-escape.
 *
 * Returns "" when the product has no real intro/section/dimension text
 * at all — callers decide their own further fallback (seoDescription,
 * title, ...).
 */
export function structuredDescription(
  product: Pick<Product, "descriptionIntroHtml" | "descriptionSections" | "dimensions">
): string {
  const parts = [
    plainText(product.descriptionIntroHtml),
    ...product.descriptionSections.map((section) => {
      const body = plainText(section.html);
      return body ? `${section.heading}. ${body}` : "";
    }),
    product.dimensions ? `Dimensions: ${product.dimensions}.` : "",
  ]
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

  return decodeResidualEntities(parts);
}
