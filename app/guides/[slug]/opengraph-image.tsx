import { ImageResponse } from "next/og";
import { getGuide } from "@/lib/content/client";
import { getLogoDataUri } from "@/lib/seo/og-logo";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = await getGuide(slug);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "flex-end",
          padding: 72,
          background: "#0b5740",
          color: "#f8f3e7",
        }}
      >
        <img src={getLogoDataUri()} width={64} height={64} alt="" style={{ borderRadius: 9999 }} />
        <div style={{ fontSize: 56, marginTop: 16, maxWidth: 900, display: "flex" }}>
          {guide?.title ?? "Guides & Inspiration"}
        </div>
      </div>
    ),
    { ...size }
  );
}
