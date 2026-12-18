"use client"

import { Calendar, History, Pencil, Trash2, User } from "lucide-react"

import type { ServiceRecordWithVehicle } from "@/lib/queries/service-records"
import { formatDate } from "@/lib/utils/format"
import { useDict } from "@/i18n/context"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface RecordCardProps {
  record: ServiceRecordWithVehicle
  onViewHistory: (vehicleId: string) => void
  onEdit: (record: ServiceRecordWithVehicle) => void
  onDelete: (record: ServiceRecordWithVehicle) => void
}

export function RecordCard({
  record,
  onViewHistory,
  onEdit,
  onDelete,
}: RecordCardProps) {
  const { vehicle } = record
  const { dict } = useDict()
  const r = dict.dashboard.records
  const c = dict.common

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-semibold leading-tight">
              {vehicle.make} {vehicle.model}
            </p>
            <p className="text-sm text-muted-foreground">{vehicle.year}</p>
          </div>
          <Badge variant="secondary" className="font-mono">
            {vehicle.licensePlate}
          </Badge>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            {formatDate(record.serviceDate)}
          </span>
          <span className="flex items-center gap-1.5">
            <User className="h-3.5 w-3.5" />
            {record.clientName}
          </span>
        </div>

        <p className="line-clamp-3 text-sm">{record.description}</p>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2 text-primary hover:text-primary"
            onClick={() => onViewHistory(vehicle.id)}
          >
            <History className="h-4 w-4" />
            {r.viewHistory}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2"
            onClick={() => onEdit(record)}
          >
            <Pencil className="h-4 w-4" />
            {c.edit}
          </Button>
          <Button
            variant="destructive"
            size="sm"
            className="h-8 px-2"
            onClick={() => onDelete(record)}
          >
            <Trash2 className="h-4 w-4" />
            {c.delete}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
