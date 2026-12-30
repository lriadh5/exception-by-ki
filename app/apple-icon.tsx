import { ImageResponse } from "next/og";

// Plain monogram apple touch icon — placeholder until Awla Home Decor has a
// real logo mark. Same brand green background as app/icon.tsx.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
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
          fontSize: 112,
          fontWeight: 700,
        }}
      >
        A
      </div>
    ),
    { ...size }
  );
}
