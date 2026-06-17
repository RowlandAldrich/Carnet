import { Wrench } from "lucide-react"
import { cn } from "@/lib/utils"

interface LogoProps {
  className?: string
  iconClassName?: string
  showText?: boolean
}

export function Logo({ className, iconClassName, showText = true }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm",
          iconClassName
        )}
      >
        <Wrench className="h-5 w-5" />
      </span>
      {showText && (
        <span className="text-xl font-semibold tracking-tight">Carnet</span>
      )}
    </div>
  )
}
