import { cn } from "@/lib/utils"

interface LogoProps {
  className?: string
  iconClassName?: string
  showText?: boolean
}

/** A tiny plate: blue band plus a "C", echoing the plates used across the app. */
export function Logo({ className, iconClassName, showText = true }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex h-8 items-stretch overflow-hidden rounded-[3px] border-[1.5px] border-plate-ink bg-plate-field",
          iconClassName
        )}
      >
        <span className="w-2 bg-plate-band" />
        <span className="flex w-6 items-center justify-center font-heading text-xl font-bold text-plate-ink">
          C
        </span>
      </span>
      {showText && (
        <span className="font-heading text-[25px] font-bold leading-none tracking-[0.01em]">
          Carnet
        </span>
      )}
    </div>
  )
}
