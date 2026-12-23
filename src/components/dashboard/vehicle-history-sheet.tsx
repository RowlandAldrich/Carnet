"use client"

import { useEffect, useState } from "react"
import { CalendarClock, History } from "lucide-react"

import { fetchVehicleHistory } from "@/lib/actions/service-records"
import type { VehicleWithHistory } from "@/lib/queries/vehicles"
import { formatDate, formatMileage, totalCost, type CurrencyCode } from "@/lib/utils/format"
import { fmt } from "@/i18n/utils"
import { useDict } from "@/i18n/context"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { LicensePlate } from "@/components/brand/license-plate"
import { useCurrency } from "@/components/dashboard/currency-context"

interface VehicleHistorySheetProps {
  vehicleId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function VehicleHistorySheet({
  vehicleId,
  open,
  onOpenChange,
}: VehicleHistorySheetProps) {
  const [vehicle, setVehicle] = useState<VehicleWithHistory | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const { dict, locale } = useDict()
  const { currency, convert, format } = useCurrency()
  const h = dict.dashboard.history

  useEffect(() => {
    if (!open || !vehicleId) return

    let active = true

    async function load(id: string) {
      setIsLoading(true)
      setVehicle(null)
      try {
        const data = await fetchVehicleHistory(id)
        if (active) setVehicle(data)
      } finally {
        if (active) setIsLoading(false)
      }
    }

    load(vehicleId)

    return () => {
      active = false
    }
  }, [open, vehicleId])

  const lastServiced = vehicle?.serviceRecords[0]?.serviceDate
  const records = vehicle?.serviceRecords ?? []
  const costs = records
    .map((rec) => {
      const cost = totalCost(rec.laborCost, rec.partsCost)
      return cost === null ? null : convert(cost, rec.currency)
    })
    .filter((c): c is number => c !== null)
  const spent = costs.length > 0 ? costs.reduce((a, b) => a + b, 0) : null
  // Newest first, so the first record with a reading is the latest one.
  const lastMileage = records.find((rec) => rec.mileage !== null)?.mileage ?? null

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2 font-heading text-[25px] font-bold">
            <History className="h-5 w-5 text-primary" />
            {h.title}
          </SheetTitle>
          <SheetDescription>{h.description}</SheetDescription>
        </SheetHeader>

        <div className="space-y-5 px-4 pb-6">
          {isLoading && <HistorySkeleton />}

          {!isLoading && vehicle && (
            <>
              <div className="space-y-3 border-b pb-5">
                <LicensePlate plate={vehicle.licensePlate} />
                <div>
                  <p className="font-heading text-[20px] font-semibold">
                    {vehicle.make} {vehicle.model}
                  </p>
                  <p className="text-sm text-muted-foreground">{vehicle.year}</p>
                </div>
                {(spent !== null || lastMileage !== null) && (
                  <dl className="space-y-0.5 tabular-nums">
                    {spent !== null && (
                      <div className="font-heading text-[20px] font-semibold">
                        {fmt(h.totalSpent, { amount: format(spent, currency) })}
                      </div>
                    )}
                    {lastMileage !== null && (
                      <div className="text-sm text-muted-foreground">
                        {fmt(h.lastMileage, { mileage: formatMileage(lastMileage, locale) })}
                      </div>
                    )}
                  </dl>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" className="gap-1">
                    <CalendarClock className="h-3.5 w-3.5" />
                    {lastServiced
                      ? fmt(h.lastServiced, { date: formatDate(lastServiced) })
                      : h.noServices}
                  </Badge>
                  <Badge variant="outline">
                    {vehicle.serviceRecords.length}{" "}
                    {vehicle.serviceRecords.length === 1 ? h.visit : h.visits}
                  </Badge>
                </div>
              </div>

              {/* A real sequence, newest first: stamp dots on a rail. */}
              <ol className="relative space-y-6 before:absolute before:top-2 before:bottom-2 before:left-[5px] before:w-px before:bg-stamp/40">
                {vehicle.serviceRecords.map((record) => (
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
            </>
          )}

          {!isLoading && !vehicle && (
            <p className="text-sm text-muted-foreground">{h.error}</p>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

function HistorySkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-24 w-full rounded-lg" />
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-16 w-full" />
    </div>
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
