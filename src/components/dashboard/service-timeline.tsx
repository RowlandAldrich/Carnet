"use client"

import type { ServiceRecord } from "@prisma/client"

import { formatDate, formatMileage, totalCost, type CurrencyCode } from "@/lib/utils/format"
import { fmt } from "@/i18n/utils"
import { useDict } from "@/i18n/context"
import { useCurrency } from "@/components/dashboard/currency-context"

/** A real sequence, newest first: stamp dots on a rail. */
export function ServiceTimeline({ records }: { records: ServiceRecord[] }) {
  const { dict } = useDict()
  const h = dict.dashboard.history

  return (
    <ol className="relative space-y-6 before:absolute before:top-2 before:bottom-2 before:left-[5px] before:w-px before:bg-stamp/40">
      {records.map((record) => (
        <li key={record.id} className="relative pl-7">
          <span
            aria-hidden="true"
            className="absolute top-1.5 left-0 h-[11px] w-[11px] rounded-full border-2 border-stamp bg-card"
          />
          <p className="font-heading text-[17px] font-semibold text-stamp">
            {formatDate(record.serviceDate)}
          </p>
          <p className="text-sm text-muted-foreground">
            {h.clientLabel} {record.clientName}
          </p>
          <p className="mt-1 whitespace-pre-wrap">{record.description}</p>
          <RecordFigures
            mileage={record.mileage}
            laborCost={record.laborCost}
            partsCost={record.partsCost}
            currency={record.currency}
          />
        </li>
      ))}
    </ol>
  )
}

function RecordFigures({
  mileage,
  laborCost,
  partsCost,
  currency,
}: {
  mileage: number | null
  laborCost: number | null
  partsCost: number | null
  currency: CurrencyCode
}) {
  const { dict, locale } = useDict()
  const { format } = useCurrency()
  const h = dict.dashboard.history
  const total = totalCost(laborCost, partsCost)
  if (mileage === null && total === null) return null

  return (
    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-0.5 text-sm tabular-nums text-muted-foreground">
      {mileage !== null && <span>{formatMileage(mileage, locale)}</span>}
      {laborCost !== null && <span>{fmt(h.labor, { amount: format(laborCost, currency) })}</span>}
      {partsCost !== null && <span>{fmt(h.parts, { amount: format(partsCost, currency) })}</span>}
      {total !== null && (
        <span className="font-semibold text-foreground">{fmt(h.total, { amount: format(total, currency) })}</span>
      )}
    </div>
  )
}
