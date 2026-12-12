/**
 * Site-wide announcement bar for the standing 20% off (excl. Olive Wood)
 * automatic discount. No end date is set on the discount itself, so this
 * has no "limited time" framing — remove/update if the discount changes.
 */
export function SaleAnnouncementBar() {
  return (
    <div className="bg-paper-dim border-b border-brand-dark/20 text-center text-xs sm:text-sm tracking-[0.08em] uppercase text-brand-dark px-4 py-2 font-medium">
      20% Off Everything — Except Olive Wood
    </div>
  );
}
