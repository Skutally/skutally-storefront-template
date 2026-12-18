import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { CheckCircle, Info, WarningCircle } from "@phosphor-icons/react"

import { cn } from "~/lib/utils"

/**
 * A notice with an icon: an error, a confirmation, something to know.
 *
 * The icon belongs to the tone rather than to the caller, because every
 * hand-built version of this panel picked its own icon, padding, radius and
 * tint, and two of them could end up on the same page disagreeing. Pass a
 * `title` when the notice needs a headline; one line of text needs none.
 *
 * The icon sits in its own grid column, so a message that wraps to three lines
 * still starts level with it instead of stepping under it.
 *
 * The paragraph rules in `app.css` are turned off inside it. They are written
 * for prose — `leading-7`, and `mt-6` on any `<p>` that is not its parent's
 * first child — and a notice is not prose: the message is the second child,
 * after the icon, so it inherited 24px of margin and dropped a line and a half
 * below the icon it belongs to. That is what every hand-built version of this
 * did, and the reason the panel looked a third taller than its one line.
 */
const alertVariants = cva(
  // min-w-0 and the wrapping rules are what keep a long message inside the
  // box. A grid column is auto-sized to its content, so a single unbroken run
  // of characters — a gateway's raw JSON reply, which has no spaces to break
  // at — widened the column past the card and the text ran off the side of a
  // phone. `anywhere` lets it break mid-token; `break-words` alone will not,
  // because it only breaks a word that could not fit on a line of its own.
  "grid grid-cols-[1.25rem_minmax(0,1fr)] items-start gap-x-3 gap-y-1 rounded-xl border p-4 text-sm [&>*]:min-w-0 [&_p]:mt-0 [&_p]:leading-5 [overflow-wrap:anywhere]",
  {
    variants: {
      tone: {
        destructive: "border-destructive/20 bg-destructive/10 text-destructive",
        success: "border-success/20 bg-success/10 text-success",
        info: "border-border bg-muted/50 text-foreground",
      },
    },
    defaultVariants: {
      tone: "destructive",
    },
  }
)

const toneIcons = {
  destructive: WarningCircle,
  success: CheckCircle,
  info: Info,
} as const

function Alert({
  className,
  tone = "destructive",
  title,
  children,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof alertVariants> & { title?: React.ReactNode }) {
  const Icon = toneIcons[tone ?? "destructive"]

  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ tone }), className)}
      {...props}
    >
      <Icon className="h-5 w-5 shrink-0" weight="fill" aria-hidden="true" />
      {title ? (
        <div className="space-y-0.5">
          <p className="font-semibold">{title}</p>
          <div className="opacity-80">{children}</div>
        </div>
      ) : (
        <div>{children}</div>
      )}
    </div>
  )
}

export { Alert, alertVariants }
