"use client"

import { History, Pencil, Trash2 } from "lucide-react"

import type { ServiceRecordWithVehicle } from "@/lib/queries/service-records"
import { formatDate } from "@/lib/utils/format"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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
  onViewHistory: (vehicleId: string) => void
  onEdit: (record: ServiceRecordWithVehicle) => void
  onDelete: (record: ServiceRecordWithVehicle) => void
}

export function RecordsTable({
  records,
  onViewHistory,
  onEdit,
  onDelete,
}: RecordsTableProps) {
  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Vehicle</TableHead>
            <TableHead>Plate</TableHead>
            <TableHead>Client</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Work performed</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {records.map((record) => (
            <TableRow key={record.id}>
              <TableCell>
                <div className="font-medium">
                  {record.vehicle.make} {record.vehicle.model}
                </div>
                <div className="text-xs text-muted-foreground">
                  {record.vehicle.year}
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="secondary" className="font-mono">
                  {record.vehicle.licensePlate}
                </Badge>
              </TableCell>
              <TableCell>{record.clientName}</TableCell>
              <TableCell className="whitespace-nowrap">
                {formatDate(record.serviceDate)}
              </TableCell>
              <TableCell className="max-w-xs">
                <span className="line-clamp-2 text-sm">
                  {record.description}
                </span>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2 text-primary hover:text-primary"
                    onClick={() => onViewHistory(record.vehicle.id)}
                  >
                    <History className="h-4 w-4" />
                    View
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2"
                    onClick={() => onEdit(record)}
                  >
                    <Pencil className="h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="h-8 px-2"
                    onClick={() => onDelete(record)}
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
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
