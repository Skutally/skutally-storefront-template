import * as React from "react"

import { cn } from "~/lib/utils"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip"

/**
 * Text that is cut short, and can be read in full on any device.
 *
 * A `title` attribute is free and correct on a desktop, and does nothing at all
 * on a phone: there is no hover, so a name ending in "…" simply cannot be read.
 * This shows the same text on hover AND on tap, so the ellipsis means the same
 * thing either way.
 *
 * The tooltip only opens when the text is ACTUALLY cut — measured, not guessed,
 * because whether a name overflows depends on the width it is given. A name
 * that fits has nothing to reveal, so it gets no pointer cursor, no tab stop
 * and nothing to tap.
 *
 * The wrapper is always rendered, even before anything is known to be cut.
 * Rendering it only once the measurement says so swaps the element for a new
 * one mid-life: the ref moves, and the observer is left watching a node that is
 * no longer in the document, so a name that became too long later never
 * reported it.
 *
 * Not for text inside a link. A tap cannot both reveal and navigate, and on a
 * product card navigation wins — the product page shows the whole name anyway.
 */
export function TruncatedText({
  text,
  className,
  as: Tag = "span",
  ...props
}: {
  /** The full text. Shown truncated, and in the tooltip in full. */
  text: string
  className?: string
  /** Element to render. Defaults to a span; pass "p" inside a text block. */
  as?: "span" | "p" | "div"
} & React.HTMLAttributes<HTMLElement>) {
  const ref = React.useRef<HTMLElement>(null)
  const [isCut, setIsCut] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  // Which kind of pointer started the current interaction. A tap must not be
  // handled twice: Radix closes the tooltip on pointerdown and opens it on the
  // focus the same tap causes, so letting both run alongside our toggle left
  // the first tap doing nothing and the second one opening it.
  const fromTouch = React.useRef(false)

  React.useEffect(() => {
    const el = ref.current
    if (!el) return

    // Covers both single-line `truncate` (overflows across) and `line-clamp`
    // (overflows down). 1px of slack: sub-pixel layout makes an exact
    // comparison report a cut on text that fits.
    const measure = () =>
      setIsCut(el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)

    measure()

    // The element's own box is what decides this, but it is a flex child: the
    // column around it is what actually resizes when the page settles, so watch
    // both or a late narrowing goes unnoticed.
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    if (el.parentElement) observer.observe(el.parentElement)

    // Web fonts land after first paint and change the measurement under us.
    document.fonts?.ready?.then(measure).catch(() => {})

    return () => observer.disconnect()
  }, [text])

  return (
    <TooltipProvider>
      <Tooltip
        open={isCut && open}
        // Hover and focus are Radix's to drive; a tap is ours, or the two
        // cancel each other out.
        onOpenChange={(next) => {
          if (fromTouch.current) return
          setOpen(isCut && next)
        }}
        delayDuration={200}
      >
        <TooltipTrigger asChild>
          <Tag
            ref={ref as React.Ref<HTMLSpanElement & HTMLParagraphElement & HTMLDivElement>}
            className={cn(className, isCut && "cursor-pointer")}
            tabIndex={isCut ? 0 : -1}
            onPointerDown={(event: React.PointerEvent) => {
              fromTouch.current = event.pointerType !== "mouse"
            }}
            onClick={(event: React.MouseEvent) => {
              if (!isCut || !fromTouch.current) return
              event.preventDefault()
              setOpen((previous) => !previous)
            }}
            {...props}
          >
            {text}
          </Tag>
        </TooltipTrigger>
        <TooltipContent
          side="top"
          align="start"
          // Narrow screens: wrap rather than run off the edge, and stay inside
          // the viewport.
          className="max-w-[min(20rem,calc(100vw-2rem))] whitespace-normal break-words"
          collisionPadding={12}
        >
          {text}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
