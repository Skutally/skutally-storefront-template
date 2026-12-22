import * as React from "react";
import { Check, CaretUpDown, X } from "@phosphor-icons/react";

import { cn } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "~/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";
import { Dialog, DialogContent, DialogTitle } from "~/components/ui/dialog";

const SELECT_DIALOG_MEDIA_QUERY = "(max-width: 1023px), ((any-pointer: coarse) and (max-width: 1366px))";

/**
 * The search field inside the full-screen select sheet.
 *
 * It carries the border, the fill and the focus ring, because the input it
 * wraps is transparent — hence focus-within rather than focus-visible.
 *
 * bg-input-background and border-input are the same tokens every other field
 * in the app uses. A transparent field on a near-black sheet reads as a line
 * of text rather than something to type in, and the ring matters more here
 * than anywhere else: the sheet opens with this field already focused, so
 * without it the shopper sees no sign of where their typing will land.
 */
export const SEARCH_FIELD_CLASSES =
  "min-w-0 flex-1 rounded-full border border-input bg-input-background px-3 " +
  "transition-[color,box-shadow] focus-within:border-ring focus-within:ring-ring/50 " +
  "focus-within:ring-[3px] [&>svg]:opacity-70";

export interface SearchableSelectOption {
  value: string;
  label: string;
}

interface SearchableSelectProps {
  options: SearchableSelectOption[];
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
  showClearButton?: boolean;
  onClear?: () => void;
  clearButtonLabel?: string;
  /**
   * Names the trigger for assistive tech. The trigger otherwise reads as its
   * own value, which says nothing about what is being chosen: a quantity
   * stepper announces "1" and no more.
   */
  ariaLabel?: string;
  /**
   * Controlled search text. Supplying it hands filtering to the caller and
   * turns cmdk's own matching off — cmdk can only match what is rendered, so a
   * caller that mounts a slice of a much larger set (the quantity picker, over
   * a deep stock figure) has to do the matching itself or typing a number
   * outside the slice would find nothing.
   */
  search?: string;
  onSearchChange?: (search: string) => void;
  /** Fires as the results list scrolls, for callers that extend it a batch at a time. */
  onListScroll?: (event: React.UIEvent<HTMLDivElement>) => void;
  /** Rendered under the results, e.g. a count of what is not shown yet. */
  listFooter?: React.ReactNode;
}

export function SearchableSelect({
  options,
  value,
  onValueChange,
  placeholder = "Select...",
  searchPlaceholder = "Search...",
  emptyText = "No results found.",
  disabled = false,
  className,
  triggerClassName,
  showClearButton = false,
  onClear,
  clearButtonLabel = "Clear selection",
  ariaLabel,
  search,
  onSearchChange,
  onListScroll,
  listFooter,
}: SearchableSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [isMobile, setIsMobile] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const [triggerWidth, setTriggerWidth] = React.useState<number>(0);

  const selectedOption = options.find((option) => option.value === value);

  React.useEffect(() => {
    if (triggerRef.current) {
      setTriggerWidth(triggerRef.current.offsetWidth);
    }
  }, [open, selectedOption]);

  React.useEffect(() => {
    const mediaQuery = window.matchMedia(SELECT_DIALOG_MEDIA_QUERY);
    const updateIsMobile = () => setIsMobile(mediaQuery.matches);

    updateIsMobile();
    mediaQuery.addEventListener("change", updateIsMobile);

    return () => mediaQuery.removeEventListener("change", updateIsMobile);
  }, []);

  const handleClear = (event: React.PointerEvent | React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    onClear?.();
  };

  const triggerButton = (
    <Button
      ref={triggerRef}
      variant="outline"
      role="combobox"
      aria-expanded={open}
      aria-label={ariaLabel}
      className={cn(
        "justify-between bg-background border-border font-normal max-w-[280px] disabled:opacity-100 disabled:bg-muted/40",
        !selectedOption && "text-muted-foreground hover:!text-foreground",
        triggerClassName
      )}
      disabled={disabled}
      onClick={isMobile ? () => setOpen(true) : undefined}
    >
      <span className="truncate">
        {selectedOption ? selectedOption.label : placeholder}
      </span>
      {showClearButton && onClear ? (
        <span
          role="button"
          aria-label={clearButtonLabel}
          tabIndex={-1}
          className="ml-2 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          onPointerDown={handleClear}
          onClick={handleClear}
        >
          <X className="h-3.5 w-3.5" />
        </span>
      ) : (
        <CaretUpDown className="ml-2 h-4 w-4 shrink-0 opacity-70" />
      )}
    </Button>
  );

  return (
    <>
      {isMobile ? (
        <>
          {triggerButton}
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent
              showCloseButton={false}
              // Send the opening focus to the search field rather than cancel
              // it. The sheet exists to be typed in, and on a phone the focus
              // IS the keyboard — without it the shopper taps a full-screen
              // search that will not accept a letter until they tap again.
              // Done here, inside Radix's own autofocus event, rather than in
              // an effect: this runs in the same task as the tap that opened
              // the sheet, and iOS raises the keyboard only for a focus that
              // happens inside a gesture.
              onOpenAutoFocus={(event) => {
                event.preventDefault();
                searchInputRef.current?.focus();
              }}
              className="top-0 left-0 h-[100dvh] w-screen max-w-none translate-x-0 translate-y-0 rounded-none border-0 p-0 sm:max-w-none lg:max-w-none"
            >
              <DialogTitle className="sr-only">{placeholder}</DialogTitle>
              <Command className="h-full rounded-none bg-background" shouldFilter={search === undefined}>
                {/* Tight gutters: this strip is chrome around the one control
                    that matters, so every pixel it takes is width off the
                    search field. */}
                <div className="flex items-center gap-2 border-b px-3 py-2.5">
                  <CommandInput
                    ref={searchInputRef}
                    placeholder={searchPlaceholder}
                    value={search}
                    onValueChange={onSearchChange}
                    wrapperClassName={SEARCH_FIELD_CLASSES}
                    className="h-11 py-0 text-base"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    // 40px of tap target, 16px of mark. The glyph can be small
                    // without the thing you hit being small.
                    className="-mr-1 h-10 w-10 shrink-0 rounded-full"
                    onClick={() => setOpen(false)}
                  >
                    <X className="h-4 w-4" />
                    <span className="sr-only">Close</span>
                  </Button>
                </div>
                <CommandList className="max-h-none flex-1 pb-4" onScroll={onListScroll}>
                  <CommandEmpty>{emptyText}</CommandEmpty>
                  <CommandGroup>
                    {options.map((option) => (
                      <CommandItem
                        key={option.value}
                        value={option.label}
                        onSelect={() => {
                          onValueChange(option.value === value ? "" : option.value);
                          setOpen(false);
                        }}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4 shrink-0",
                            value === option.value ? "opacity-100" : "opacity-0"
                          )}
                        />
                        <span className="truncate">{option.label}</span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                  {listFooter}
                </CommandList>
              </Command>
            </DialogContent>
          </Dialog>
        </>
      ) : (
        <Popover open={open} onOpenChange={setOpen} modal={true}>
          <PopoverTrigger asChild>
            {triggerButton}
          </PopoverTrigger>
          <PopoverContent
            className={cn("w-auto overflow-hidden p-0 max-h-[var(--radix-popover-content-available-height)]", className)}
            align="start"
            collisionPadding={12}
            style={{
              minWidth: Math.max(triggerWidth, 200),
              maxWidth: 350,
              maxHeight: "var(--radix-popover-content-available-height)",
            }}
          >
            <Command shouldFilter={search === undefined}>
              <CommandInput
                placeholder={searchPlaceholder}
                value={search}
                onValueChange={onSearchChange}
              />
              <CommandList
                className="max-h-[min(calc(var(--radix-popover-content-available-height)-3rem),300px)]"
                onScroll={onListScroll}
              >
                <CommandEmpty>{emptyText}</CommandEmpty>
                <CommandGroup>
                  {options.map((option) => (
                    <CommandItem
                      key={option.value}
                      value={option.label}
                      onSelect={() => {
                        onValueChange(option.value === value ? "" : option.value);
                        setOpen(false);
                      }}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4 shrink-0",
                          value === option.value ? "opacity-100" : "opacity-0"
                        )}
                      />
                      <span className="truncate">{option.label}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
                {listFooter}
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      )}
    </>
  );
}
