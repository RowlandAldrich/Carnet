"use client"

import { useEffect, useState } from "react"
import { CalendarClock, History } from "lucide-react"

import { fetchVehicleHistory } from "@/lib/actions/service-records"
import type { VehicleWithHistory } from "@/lib/queries/vehicles"
import { formatDate } from "@/lib/utils/format"
import { fmt } from "@/i18n/dictionaries"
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
import { Separator } from "@/components/ui/separator"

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
  const { dict } = useDict()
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

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            {h.title}
          </SheetTitle>
          <SheetDescription>{h.description}</SheetDescription>
        </SheetHeader>

        <div className="space-y-5 px-4 pb-6">
          {isLoading && <HistorySkeleton />}

          {!isLoading && vehicle && (
            <>
              <div className="space-y-3 rounded-lg border bg-muted/30 p-4">
                <div>
                  <p className="text-lg font-semibold">
                    {vehicle.make} {vehicle.model}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {vehicle.year} &middot; {vehicle.licensePlate}
                  </p>
                </div>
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

              <div className="space-y-4">
                {vehicle.serviceRecords.map((record, index) => (
                  <div key={record.id} className="relative pl-5">
                    <span className="absolute left-0 top-1.5 h-2 w-2 rounded-full bg-primary" />
                    {index < vehicle.serviceRecords.length - 1 && (
                      <span className="absolute left-[3.5px] top-4 h-full w-px bg-border" />
                    )}
                    <p className="text-sm font-medium">
                      {formatDate(record.serviceDate)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {h.clientLabel} {record.clientName}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm">
                      {record.description}
                    </p>
                    {index < vehicle.serviceRecords.length - 1 && (
                      <Separator className="mt-4" />
                    )}
                  </div>
                ))}
              </div>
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
