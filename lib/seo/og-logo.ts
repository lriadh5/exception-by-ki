import { readFileSync } from "node:fs";
import { join } from "node:path";

let cached: string | undefined;

/** Base64 data URI for the logo, for embedding in next/og ImageResponse JSX (which can't fetch a relative /public URL at render time). */
export function getLogoDataUri(): string {
  if (!cached) {
    const bytes = readFileSync(join(process.cwd(), "public/awla-logo-og.png"));
    cached = `data:image/png;base64,${bytes.toString("base64")}`;
  }
  return cached;
}
