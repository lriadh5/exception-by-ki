import Image from "next/image";

export function Logo({
  size = 96,
  className = "",
  priority = false,
}: {
  /** Intrinsic request size in px (square) — keep well above the largest rendered size for sharp phone/retina display. */
  size?: number;
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src="/awla-logo.png"
      alt="Awla Home Decor"
      width={size}
      height={size}
      priority={priority}
      className={className}
    />
  );
}
