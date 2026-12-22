"use client";

import { Package, ShoppingCart, Storefront, UserCircle } from "@phosphor-icons/react";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router";
import { Badge } from "~/components/ui/badge";
import { loadPersistedProductsFiltersState } from "~/lib/constants/products-filters";
import { useCartStore } from "~/lib/stores/cart";
import { cn } from "~/lib/utils";

function MobileBottomNavItem({
  to,
  label,
  icon: Icon,
  isActive,
  badge,
  emphasized = false,
}: {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string; weight?: "regular" | "fill" }>;
  isActive: boolean;
  badge?: number;
  emphasized?: boolean;
}) {
  return (
    <Link
      to={to}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "relative flex min-h-14 flex-col items-center justify-end gap-1 rounded-2xl px-2 pb-1 pt-2 text-center text-[11px] font-medium",
        // The native tap highlight is switched off below, so the pressed state
        // is entirely ours to draw. At 5% it was invisible on both themes —
        // a tab looked the same whether or not the tap had registered.
        "transition-[transform,background-color] duration-100 ease-out active:scale-90",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
        "active:bg-foreground/10 select-none",
        isActive && emphasized && "text-primary",
        isActive && !emphasized && "text-foreground",
        !isActive && "text-muted-foreground"
      )}
      style={{ WebkitTapHighlightColor: "transparent", userSelect: "none" }}
    >
      <span
        className={cn(
          "relative flex items-center justify-center transition-all duration-200",
          emphasized
            ? cn(
              "mb-1 size-12 rounded-full border shadow-md",
              isActive
                ? "border-primary/30 bg-primary text-primary-foreground"
                : "border-border bg-background text-foreground"
            )
            : cn(
              "size-10 rounded-full",
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground"
            )
        )}
      >
        <Icon
          className={emphasized ? "h-6 w-6" : "h-5 w-5"}
          weight={isActive ? "fill" : "regular"}
        />
        {/* The count has to read against three different things: the bar, the
            plain icon, and the filled primary circle this tab wears when it is
            active. Badge's default variant is bg-input/90 — white at 16% on
            dark — so it washed out into all three and the number was barely
            there. A solid destructive fill with white digits is legible on
            every one, and the ring punches it off the icon underneath. */}
        {badge !== undefined && badge > 0 && (
          <Badge
            className={cn(
              "absolute -right-1.5 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px]",
              "border-transparent bg-destructive font-semibold text-white ring-2 ring-background dark:bg-destructive",
              emphasized && "-right-1"
            )}
          >
            {badge > 99 ? "99+" : badge}
          </Badge>
        )}
      </span>
      <span>{label}</span>
    </Link>
  );
}

export function MobileBottomNav() {
  const location = useLocation();
  const cartStore = useCartStore();
  const [isHydrated, setIsHydrated] = useState(false);

  const productsLinkWithFilters = useMemo(() => {
    if (location.pathname === "/products") {
      return `/products${location.search}`;
    }

    if (location.pathname.startsWith("/products") && location.state?.from === "plp") {
      return `/products${location.search}`;
    }

    // Only after hydration — the server can't read localStorage, so the
    // first client render must match its plain "/products" href.
    if (isHydrated) {
      const savedFilters = loadPersistedProductsFiltersState();
      if (savedFilters?.searchParams) {
        return `/products?${savedFilters.searchParams}`;
      }
    }

    return "/products";
  }, [isHydrated, location.pathname, location.search, location.state]);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const cartItemCount = isHydrated ? cartStore.totalItems : undefined;

  const isActive = (path: string) => {
    // "/" renders the products page (routes/home.tsx re-exports it, with its
    // own meta and canonical), so the catalogue is what the shopper is looking
    // at under either path and Products is the tab that should light up.
    if (path === "/products") {
      return (
        location.pathname.startsWith("/products") ||
        location.pathname === "/" ||
        location.pathname === "/home"
      );
    }

    if (path === "/cart") {
      return location.pathname.startsWith("/cart") || location.pathname.startsWith("/checkout");
    }

    return location.pathname.startsWith(path);
  };

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85 lg:hidden"
    >
      {/* max(), not the inset plus a fixed gap. A phone with a home indicator
          already reserves ~34px down there, and adding 12px on top of it gave
          the bar a band of empty background taller than the labels. Where the
          device reserves nothing, the 0.5rem floor keeps the tabs off the
          screen edge. */}
      <div className="mx-auto max-w-screen-md px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-1">
        {/* Four tabs, not five: Home pointed at "/", which renders the same
            products page this tab does, so the bar offered two ways to the one
            screen. The "/" route stays — it is the catalogue's landing URL and
            carries the canonical — it just no longer has a tab of its own. */}
        <div className="grid grid-cols-4 items-end gap-1">
          <MobileBottomNavItem
            to={productsLinkWithFilters}
            label="Products"
            icon={Storefront}
            isActive={isActive("/products")}
          />
          <MobileBottomNavItem
            to="/cart"
            label="Cart"
            icon={ShoppingCart}
            isActive={isActive("/cart")}
            badge={cartItemCount}
          />
          <MobileBottomNavItem
            to="/orders"
            label="Orders"
            icon={Package}
            isActive={isActive("/orders")}
          />
          <MobileBottomNavItem
            to="/profile"
            label="Account"
            icon={UserCircle}
            isActive={isActive("/profile")}
          />
        </div>
      </div>
    </nav>
  );
}
