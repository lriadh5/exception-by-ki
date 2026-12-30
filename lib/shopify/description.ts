import sanitizeHtml from "sanitize-html";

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
  return sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} })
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

    sections.push({ heading: section.heading, html: cleanedBlocks.join("") });
  }

  const introHtml = introBlocks.map(cleanBlock).filter(Boolean).join("");

  return { introHtml, sections, dimensions };
}
