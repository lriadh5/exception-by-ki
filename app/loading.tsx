import { Logo } from "@/components/layout/Logo";

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-24 flex items-center justify-center">
      <Logo className="text-2xl animate-pulse" />
      <span role="status" aria-label="Loading" className="sr-only">
        Loading
      </span>
    </div>
  );
}
