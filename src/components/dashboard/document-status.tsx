"use client"

import { CircleCheck, Clock, TriangleAlert } from "lucide-react"

import type { CarDocument } from "@/lib/queries/owned-vehicles"
import { daysUntil, documentStatus } from "@/lib/utils/car-documents"
import { useDict } from "@/i18n/context"
import { fmt } from "@/i18n/utils"
import { cn } from "@/lib/utils"

const ICONS = { ok: CircleCheck, soon: Clock, expired: TriangleAlert }

/** "Expires in 12 days", told by icon and words, not by color alone. */
export function DocumentStatus({
  document,
  showName = false,
}: {
  document: CarDocument
  showName?: boolean
}) {
  const { dict, locale } = useDict()
  const d = dict.dashboard.carDocs
  const daysLeft = daysUntil(document.expiresAt)
  const status = documentStatus(daysLeft)
  const Icon = ICONS[status]
  const texts = document.type === "ROAD_TAX" ? d.due : d.expiry

  let text: string
  if (daysLeft === 0) text = texts.today
  else {
    const forms = daysLeft < 0 ? texts.past : texts.left
    const n = Math.abs(daysLeft)
    const category = new Intl.PluralRules(locale).select(n)
    text = fmt(category === "one" || category === "few" ? forms[category] : forms.other, {
      n: new Intl.NumberFormat(locale).format(n),
    })
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-sm",
        status === "ok" && "text-muted-foreground",
        status === "soon" && "font-bold",
        status === "expired" && "font-bold text-destructive"
      )}
    >
      <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
      {showName ? `${d.types[document.type].short}: ${text}` : text}
    </span>
  )
}
