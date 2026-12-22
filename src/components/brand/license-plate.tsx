import { cn } from "@/lib/utils"

interface LicensePlateProps {
  plate: string
  /** Country code printed on the EU band. Visual only; not stored. */
  country?: string
  size?: "sm" | "md"
  className?: string
}

/** Ring of twelve stars, as printed on the blue band of EU plates. */
function EuStars({ className }: { className?: string }) {
  const stars = Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * Math.PI * 2 - Math.PI / 2
    return { x: 12 + Math.cos(angle) * 8, y: 12 + Math.sin(angle) * 8 }
  })
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      {stars.map(({ x, y }, i) => (
        <path
          key={i}
          transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(0.38)`}
          d="M0,-3.4 L0.99,-1.05 L3.23,-1.05 L1.42,0.4 L2.0,2.75 L0,1.35 L-2.0,2.75 L-1.42,0.4 L-3.23,-1.05 L-0.99,-1.05 Z"
          fill="#ffcc00"
        />
      ))}
    </svg>
  )
}

/**
 * An EU-style number plate. This is Carnet's signature element: wherever a
 * vehicle is identified, it is identified by its plate.
 */
export function LicensePlate({
  plate,
  country = "RO",
  size = "md",
  className,
}: LicensePlateProps) {
  const sm = size === "sm"
  return (
    <span
      role="img"
      aria-label={plate}
      className={cn(
        "inline-flex shrink-0 items-stretch overflow-hidden rounded-[3px] border-[1.5px] border-plate-ink bg-plate-field text-plate-ink select-all",
        sm ? "h-6" : "h-8",
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex flex-col items-center justify-center bg-plate-band font-heading font-semibold leading-none text-white",
          sm ? "w-3.5 gap-px text-[7px]" : "w-5 gap-0.5 text-[9px]"
        )}
      >
        <EuStars className={sm ? "h-2.5 w-2.5" : "h-3.5 w-3.5"} />
        {country}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "flex items-center font-heading font-semibold whitespace-nowrap tabular-nums uppercase",
          sm ? "px-1.5 text-[15px] tracking-[0.06em]" : "px-2.5 text-[21px] tracking-[0.08em]"
        )}
      >
        {plate}
      </span>
    </span>
  )
}
