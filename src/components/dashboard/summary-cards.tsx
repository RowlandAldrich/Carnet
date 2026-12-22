"use client"

import type { RecordsSummary } from "@/lib/queries/service-records"
import { useDict } from "@/i18n/context"
import { fmt } from "@/i18n/utils"

type PluralForms = { one: string; few: string; other: string }

/** One quiet sentence instead of stat tiles: "48 entries for 31 vehicles and 27 clients." */
export function SummaryCards({ summary }: { summary: RecordsSummary }) {
  const { dict, locale } = useDict()
  const s = dict.dashboard.summary
  const rules = new Intl.PluralRules(locale)

  function count(n: number, forms: PluralForms) {
    const category = rules.select(n)
    const form = category === "one" || category === "few" ? forms[category] : forms.other
    return fmt(form, { n: new Intl.NumberFormat(locale).format(n) })
  }

  if (summary.totalRecords === 0) {
    return <p className="text-muted-foreground">{s.none}</p>
  }

  return (
    <p className="text-muted-foreground">
      {fmt(s.sentence, {
        entries: count(summary.totalRecords, s.entries),
        vehicles: count(summary.totalVehicles, s.vehicles),
        clients: count(summary.totalClients, s.clients),
      })}
    </p>
  )
}
