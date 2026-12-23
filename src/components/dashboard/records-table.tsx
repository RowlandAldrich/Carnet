"use client"

import { History, Pencil, Trash2 } from "lucide-react"

import type { ServiceRecordWithVehicle } from "@/lib/queries/service-records"
import { formatMileage, totalCost } from "@/lib/utils/format"
import { useDict } from "@/i18n/context"
import { useCurrency } from "@/components/dashboard/currency-context"
import { Button } from "@/components/ui/button"
import { DateStamp } from "@/components/brand/date-stamp"
import { LicensePlate } from "@/components/brand/license-plate"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

interface RecordsTableProps {
  records: ServiceRecordWithVehicle[]
  justLoggedId?: string | null
  onViewHistory: (vehicleId: string) => void
  onEdit: (record: ServiceRecordWithVehicle) => void
  onDelete: (record: ServiceRecordWithVehicle) => void
}

export function RecordsTable({
  records,
  justLoggedId,
  onViewHistory,
  onEdit,
  onDelete,
}: RecordsTableProps) {
  const { dict, locale } = useDict()
  const { format } = useCurrency()
  const r = dict.dashboard.records
  const c = dict.common

  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-20">{r.colDate}</TableHead>
            <TableHead>{r.colVehicle}</TableHead>
            <TableHead>{r.colPlate}</TableHead>
            <TableHead>{r.colClient}</TableHead>
            <TableHead>{r.colWork}</TableHead>
            <TableHead className="text-right">{r.colMileage}</TableHead>
            <TableHead className="text-right">{r.colCost}</TableHead>
            <TableHead className="text-right">{r.colActions}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {records.map((record) => (
            <TableRow key={record.id} className="hover:bg-muted/40">
              <TableCell className="py-3">
                <DateStamp
                  date={record.serviceDate}
                  animate={record.id === justLoggedId}
                />
              </TableCell>
              <TableCell>
                <div className="font-heading text-[18px] font-semibold">
                  {record.vehicle.make} {record.vehicle.model}
                </div>
                <div className="text-xs text-muted-foreground">
                  {record.vehicle.year}
                </div>
              </TableCell>
              <TableCell>
                <LicensePlate plate={record.vehicle.licensePlate} size="sm" />
              </TableCell>
              <TableCell>{record.clientName}</TableCell>
              <TableCell className="max-w-sm whitespace-normal">
                <span className="line-clamp-2">
                  {record.description}
                </span>
              </TableCell>
              <TableCell className="text-right whitespace-nowrap tabular-nums">
                {record.mileage === null ? "–" : formatMileage(record.mileage, locale)}
              </TableCell>
              <TableCell className="text-right font-semibold whitespace-nowrap tabular-nums">
                {(() => {
                  const cost = totalCost(record.laborCost, record.partsCost)
                  return cost === null ? "–" : format(cost, record.currency)
                })()}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-primary hover:text-primary"
                    onClick={() => onViewHistory(record.vehicle.id)}
                  >
                    <History className="h-4 w-4" />
                    {r.view}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(record)}
                  >
                    <Pencil className="h-4 w-4" />
                    {c.edit}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => onDelete(record)}
                  >
                    <Trash2 className="h-4 w-4" />
                    {c.delete}
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
