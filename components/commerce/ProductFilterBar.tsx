"use client";

import { useState } from "react";
import { SORT_KEYS, SORT_LABELS, type SortKey } from "@/lib/commerce/sort";

/**
 * Category + sort controls shared by /shop-all and /collections/[handle].
 * On phones this collapses behind a "Filter" button so products show first
 * — the bar can wrap onto several lines once there are enough categories,
 * which would otherwise push the whole grid below the fold.
 */
export function ProductFilterBar({
  basePath,
  categories,
  activeCategory,
  sort,
}: {
  basePath: string;
  categories: string[];
  activeCategory?: string;
  sort: SortKey;
}) {
  const [open, setOpen] = useState(false);

  function href(params: { category?: string; sort?: SortKey }) {
    const qs = new URLSearchParams();
    if (params.category) qs.set("category", params.category);
    if (params.sort && params.sort !== "relevance") qs.set("sort", params.sort);
    const query = qs.toString();
    return query ? `${basePath}?${query}` : basePath;
  }

  return (
    <div className="mb-8 pb-4 border-b border-line text-sm">
      {categories.length > 1 && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="md:hidden flex items-center gap-1.5 text-ink mb-3"
        >
          Filter{activeCategory ? `: ${activeCategory}` : ""}
          <span aria-hidden="true">{open ? "▴" : "▾"}</span>
        </button>
      )}

      <div
        className={`flex-wrap items-center justify-between gap-4 ${
          open ? "flex" : "hidden"
        } md:flex`}
      >
        {categories.length > 1 ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-ink-soft mr-1">Category:</span>
            <a
              href={href({ sort })}
              className={!activeCategory ? "text-ink underline" : "text-ink-soft hover:text-ink"}
            >
              All
            </a>
            {categories.map((c) => (
              <a
                key={c}
                href={href({ category: c, sort })}
                className={activeCategory === c ? "text-ink underline" : "text-ink-soft hover:text-ink"}
              >
                {c}
              </a>
            ))}
          </div>
        ) : (
          <span />
        )}

        <div className="flex items-center gap-2">
          <span className="text-ink-soft">Sort:</span>
          {SORT_KEYS.map((key) => (
            <a
              key={key}
              href={href({ category: activeCategory, sort: key })}
              className={sort === key ? "text-ink underline" : "text-ink-soft hover:text-ink"}
            >
              {SORT_LABELS[key]}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
