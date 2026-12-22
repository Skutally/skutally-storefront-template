"use client";

import { ChatCircle, Storefront } from "@phosphor-icons/react";
import { Link } from "react-router";
import { Button } from "~/components/ui/button";
import { useIntercom } from "~/components/intercom";
import { useBrand } from "~/components/providers/brand-provider";
import { cn } from "~/lib/utils";

interface MobileTopBarProps {
  isHidden?: boolean;
}

export function MobileTopBar({ isHidden = false }: MobileTopBarProps) {
  const brand = useBrand();
  const { show: showIntercom } = useIntercom();

  return (
    <div
      className={cn(
        "sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85 lg:hidden",
        "transition-transform duration-300 ease-out will-change-transform",
        isHidden && "-translate-y-full"
      )}
    >
      <div className="lg:container lg:mx-auto flex h-14 items-center justify-between px-2 lg:px-4">
        <Link
          to="/"
          aria-label={`${brand.name} - Go to homepage`}
          className={cn(
            "flex items-center gap-2 rounded-md p-1 transition-opacity",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 hover:opacity-80"
          )}
        >
          {brand.logoUrl ? (
            /* Same two-<img> theme swap the desktop header uses. An <img> SVG
               is an isolated document, so a logo with a baked-in plate cannot
               adapt to the theme from inside; a single light logo was being
               served to dark mode here. darkLogoUrl falls back to the light
               one, so a store with a single mode-agnostic logo is unaffected.
               h-9 in this h-14 bar is the proportion the h-16 desktop bar
               gives its h-10 logo. */
            <>
              <img
                src={brand.logoUrl}
                alt={brand.name}
                className="h-9 w-auto object-contain dark:hidden"
              />
              <img
                src={brand.darkLogoUrl || brand.logoUrl}
                alt={brand.name}
                className="hidden h-9 w-auto object-contain dark:block"
              />
            </>
          ) : (
            <div className="flex items-center justify-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Storefront className="h-5 w-5" weight="fill" />
              </div>
              <span className="text-lg font-semibold text-primary">{brand.name}</span>
            </div>
          )}
        </Link>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="gap-2 text-foreground/80 hover:text-foreground"
          onClick={showIntercom}
        >
          <ChatCircle className="h-4 w-4" />
          <span>Support</span>
        </Button>
      </div>
    </div>
  );
}
