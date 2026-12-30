import { ImageResponse } from "next/og";
import { getLogoDataUri } from "@/lib/seo/og-logo";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#0b5740",
          color: "#f8f3e7",
        }}
      >
        <img src={getLogoDataUri()} width={160} height={160} alt="" style={{ borderRadius: 9999 }} />
        <div style={{ fontSize: 48, marginTop: 28, display: "flex" }}>Guides & Inspiration</div>
      </div>
    ),
    { ...size }
  );
}
