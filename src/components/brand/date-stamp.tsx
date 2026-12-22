"use client"

import { useDict } from "@/i18n/context"
import { cn } from "@/lib/utils"

interface DateStampProps {
  date: Date | string
  /** Play the one-off "stamp lands" animation (for a just-logged entry). */
  animate?: boolean
  className?: string
}

/**
 * A rubber-stamp date, the way workshops mark a paper service book.
 * Violet is reserved for this: it always means "when work happened".
 */
export function DateStamp({ date, animate, className }: DateStampProps) {
  const { locale } = useDict()
  const d = new Date(date)
  const day = d.getDate()
  const month = new Intl.DateTimeFormat(locale, { month: "short" })
    .format(d)
    .replace(/\.$/, "")
  const year = d.getFullYear()
  const full = new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(d)

  return (
    <time
      dateTime={d.toISOString()}
      title={full}
      className={cn(
        "inline-flex w-[4.25rem] shrink-0 -rotate-2 flex-col items-center rounded-[3px] border-2 border-stamp px-1 py-1 font-heading leading-none text-stamp",
        animate && "stamp-land",
        className
      )}
    >
      <span className="sr-only">{full}</span>
      <span aria-hidden="true" className="text-[25px] font-bold tabular-nums">
        {day}
      </span>
      <span aria-hidden="true" className="mt-0.5 text-[13px] font-semibold">
        {month}
      </span>
      <span
        aria-hidden="true"
        className="mt-1 w-full border-t border-stamp/60 pt-0.5 text-center text-[12px] font-medium tabular-nums"
      >
        {year}
      </span>
    </time>
  )
}
