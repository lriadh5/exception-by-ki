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
          alignItems: "center",
          justifyContent: "center",
          background: "#eee0d2",
        }}
      >
        <img src={getLogoDataUri()} width={500} height={500} alt="" />
      </div>
    ),
    { ...size }
  );
}
