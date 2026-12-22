"use client"

import { History, Pencil, Trash2 } from "lucide-react"

import type { ServiceRecordWithVehicle } from "@/lib/queries/service-records"
import { useDict } from "@/i18n/context"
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
  const { dict } = useDict()
  const r = dict.dashboard.records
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
