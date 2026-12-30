import { ImageResponse } from "next/og";

// Plain monogram favicon — placeholder until Awla Home Decor has a real logo
// mark. Same brand green background as the OG images (app/opengraph-image.tsx).
export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0b5740",
          color: "#f8f3e7",
          fontSize: 320,
          fontWeight: 700,
        }}
      >
        A
      </div>
    ),
    { ...size }
  );
}
