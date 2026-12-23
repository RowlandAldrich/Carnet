"use client"

import { History, Pencil, Trash2 } from "lucide-react"

import type { ServiceRecordWithVehicle } from "@/lib/queries/service-records"
import { formatMileage, totalCost } from "@/lib/utils/format"
import { useDict } from "@/i18n/context"
import { useCurrency } from "@/components/dashboard/currency-context"
import { Button } from "@/components/ui/button"
import { DateStamp } from "@/components/brand/date-stamp"
import { LicensePlate } from "@/components/brand/license-plate"

interface RecordCardProps {
  record: ServiceRecordWithVehicle
  /** True for the entry that was just logged: its stamp lands once. */
  justLogged?: boolean
  onViewHistory: (vehicleId: string) => void
  onEdit: (record: ServiceRecordWithVehicle) => void
  onDelete: (record: ServiceRecordWithVehicle) => void
}

/** One logbook entry: stamp on the left, the car and the work on the right. */
export function RecordCard({
  record,
  justLogged,
  onViewHistory,
  onEdit,
  onDelete,
}: RecordCardProps) {
  const { vehicle } = record
  const { dict, locale } = useDict()
  const { format } = useCurrency()
  const r = dict.dashboard.records
  const cost = totalCost(record.laborCost, record.partsCost)
  const c = dict.common

  return (
    <article className="flex gap-4 py-5 first:pt-0 last:pb-0 sm:gap-6">
      <DateStamp date={record.serviceDate} animate={justLogged} className="mt-0.5 self-start" />

      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <div>
            <h3 className="text-[20px] font-semibold">
              {vehicle.make} {vehicle.model}{" "}
              <span className="font-medium text-muted-foreground">{vehicle.year}</span>
            </h3>
            <p className="text-sm text-muted-foreground">{record.clientName}</p>
          </div>
          <LicensePlate plate={vehicle.licensePlate} />
        </div>

        {(record.mileage !== null || cost !== null) && (
          <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm tabular-nums">
            {record.mileage !== null && (
              <div>
                <dt className="sr-only">{r.colMileage}</dt>
                <dd>{formatMileage(record.mileage, locale)}</dd>
              </div>
            )}
            {cost !== null && (
              <div>
                <dt className="sr-only">{r.colCost}</dt>
                <dd className="font-semibold">{format(cost, record.currency)}</dd>
              </div>
            )}
          </dl>
        )}

        <p className="line-clamp-3 max-w-[70ch] whitespace-pre-line">{record.description}</p>

        <div className="-ml-2 flex flex-wrap items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="text-primary hover:text-primary"
            onClick={() => onViewHistory(vehicle.id)}
          >
            <History />
            {r.viewHistory}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onEdit(record)}>
            <Pencil />
            {c.edit}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => onDelete(record)}
          >
            <Trash2 />
            {c.delete}
          </Button>
        </div>
      </div>
    </article>
  )
}
