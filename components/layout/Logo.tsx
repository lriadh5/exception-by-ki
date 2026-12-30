// Plain text wordmark — placeholder until Awla Home Decor has a real logo
// mark. Uses the site's existing serif display font and ink color so it
// reads consistently with page headings (see app/globals.css ".font-serif").
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`font-serif text-ink tracking-tight ${className}`}>
      Awla Home Decor
    </span>
  );
}
