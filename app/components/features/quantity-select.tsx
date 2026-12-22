import { useMemo, useState } from "react";

import { SearchableSelect } from "~/components/ui/searchable-select";

/**
 * The quantity picker, shared by the cart, the product page and the product
 * cards. One control in all four places, and one place to fix.
 *
 * It offers every number up to the line's stock without building them all.
 * Each of those screens used to render one item per unit of stock —
 * `Array.from({ length: inventoryAvailable })` — so the work of opening the
 * menu was proportional to warehouse stock, and a variant with tens of
 * thousands in stock stalled the menu before it painted. Worse on the
 * searchable ones, where cmdk then scored every one of those items on every
 * keystroke.
 *
 * Instead a page of numbers is mounted and extended as the list is scrolled,
 * and typing filters the whole range rather than the page — so a shopper who
 * wants 12,345 types it instead of scrolling to it. Opening the menu costs the
 * same whether the line has 60 in stock or sixty thousand.
 */
const PAGE = 100;

export function QuantitySelect({
  quantity,
  stock,
  onSelect,
  disabled = false,
  ariaLabel,
  triggerClassName,
}: {
  quantity: number;
  stock: number;
  onSelect: (quantity: number) => void;
  disabled?: boolean;
  ariaLabel?: string;
  triggerClassName?: string;
}) {
  // `quantity` is in the ceiling too, so a line whose stock has fallen below
  // what is already in the cart can still offer the number it stands at.
  const ceiling = Math.max(stock > 0 ? stock : 0, quantity);

  const [search, setSearch] = useState("");
  const [shown, setShown] = useState(PAGE);

  const { options, total } = useMemo(() => {
    const matches = (n: number) => !search || n.toString().includes(search);

    const options = [];
    let total = 0;
    for (let n = 1; n <= ceiling; n++) {
      if (!matches(n)) continue;
      total += 1;
      if (options.length < shown) {
        options.push({ value: n.toString(), label: n.toString() });
      }
    }
    return { options, total };
  }, [ceiling, search, shown]);

  const handleSearchChange = (next: string) => {
    setSearch(next);
    setShown(PAGE);
  };

  const handleListScroll = (event: React.UIEvent<HTMLDivElement>) => {
    if (options.length >= total) return;

    const el = event.currentTarget;
    if (el.scrollHeight - el.scrollTop - el.clientHeight > 120) return;

    setShown((current) => current + PAGE);
  };

  return (
    <SearchableSelect
      options={options}
      value={quantity.toString()}
      onValueChange={(value) => {
        const next = parseInt(value);
        if (!Number.isNaN(next)) onSelect(next);
      }}
      // The trigger falls back to the placeholder when the current quantity is
      // not among the mounted options, which is how a line standing at 12,345
      // still reads 12,345 without that number having to be rendered.
      placeholder={quantity.toString()}
      searchPlaceholder="Qty..."
      emptyText="No such quantity."
      disabled={disabled}
      ariaLabel={ariaLabel}
      triggerClassName={triggerClassName}
      search={search}
      onSearchChange={handleSearchChange}
      onListScroll={handleListScroll}
      listFooter={
        options.length < total ? (
          <p className="px-3 py-2 text-xs text-muted-foreground">
            Showing {options.length} of {total.toLocaleString()} — scroll for
            more, or type a number.
          </p>
        ) : null
      }
    />
  );
}
