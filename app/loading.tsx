import { Logo } from "@/components/layout/Logo";

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-24 flex items-center justify-center">
      <Logo size={64} className="h-14 w-14 animate-pulse" />
      <span role="status" aria-label="Loading" className="sr-only">
        Loading
      </span>
    </div>
  );
}
