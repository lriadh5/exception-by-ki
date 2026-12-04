const badges = [
  {
    label: "Free Shipping",
    detail: "On orders $70+",
    icon: (
      <path d="M1 3h13v13H1zM14 8h4l3 3v5h-7zM5 19a2 2 0 100-4 2 2 0 000 4zM17.5 19a2 2 0 100-4 2 2 0 000 4z" />
    ),
  },
  {
    label: "Easy Returns",
    detail: "30-day returns",
    icon: (
      <path d="M3 12a9 9 0 109-9M3 12V4M3 12h8" strokeLinecap="round" strokeLinejoin="round" />
    ),
  },
  {
    label: "Secure Checkout",
    detail: "Encrypted payments",
    icon: (
      <path
        d="M6 11V7a6 6 0 1112 0v4M4 11h16v10H4z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  {
    label: "Handcrafted Quality",
    detail: "Hand-finished pieces",
    icon: (
      <path
        d="M12 2l2.4 7.4H22l-6.3 4.6L18 21l-6-4.4L6 21l2.3-7-6.3-4.6h7.6z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
];

export function TrustBadges() {
  return (
    <section className="bg-paper-dim border-y border-line">
      <div className="mx-auto max-w-5xl px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
        {badges.map((badge) => (
          <div key={badge.label} className="flex items-start gap-3">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              className="w-6 h-6 shrink-0 text-brand-dark mt-0.5"
              aria-hidden="true"
            >
              {badge.icon}
            </svg>
            <div>
              <p className="text-sm font-medium text-ink">{badge.label}</p>
              <p className="text-xs text-ink-soft">{badge.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
