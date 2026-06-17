"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { ClipboardList, SearchX } from "lucide-react"

import type { ServiceRecordWithVehicle } from "@/lib/queries/service-records"
import { RecordsToolbar } from "@/components/dashboard/records-toolbar"
import { RecordCard } from "@/components/dashboard/record-card"
import { RecordsTable } from "@/components/dashboard/records-table"
import { VehicleHistorySheet } from "@/components/dashboard/vehicle-history-sheet"
import { EditServiceRecordDialog } from "@/components/dashboard/edit-service-record-dialog"
import { DeleteServiceRecordDialog } from "@/components/dashboard/delete-service-record-dialog"

interface RecordsOverviewProps {
  records: ServiceRecordWithVehicle[]
  makes: string[]
  onAddRecord?: () => void
}

export function RecordsOverview({
  records,
  makes,
  onAddRecord,
}: RecordsOverviewProps) {
  const searchParams = useSearchParams()
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(
    null
  )
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editingRecord, setEditingRecord] =
    useState<ServiceRecordWithVehicle | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [deletingRecord, setDeletingRecord] =
    useState<ServiceRecordWithVehicle | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const isFiltered =
    !!searchParams.get("search") ||
    !!searchParams.get("make") ||
    !!searchParams.get("dateFrom") ||
    !!searchParams.get("dateTo")

  function handleViewHistory(vehicleId: string) {
    setSelectedVehicleId(vehicleId)
    setSheetOpen(true)
  }

  function handleEdit(record: ServiceRecordWithVehicle) {
    setEditingRecord(record)
    setEditOpen(true)
  }

  function handleDelete(record: ServiceRecordWithVehicle) {
    setDeletingRecord(record)
    setDeleteOpen(true)
  }

  return (
    <div className="space-y-5">
      <RecordsToolbar makes={makes} />

      {records.length === 0 ? (
        isFiltered ? (
          <EmptyState
            icon={<SearchX className="h-6 w-6" />}
            title="No matching records"
            description="Try adjusting your search or filters."
          />
        ) : (
          <EmptyState
            icon={<ClipboardList className="h-6 w-6" />}
            title="No service records yet"
            description="Add your first service record to start building work history."
            actionLabel="Add a record"
            onAction={onAddRecord}
          />
        )
      ) : (
        <>
          {/* Cards on mobile/tablet, table on desktop */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:hidden">
            {records.map((record) => (
              <RecordCard
                key={record.id}
                record={record}
                onViewHistory={handleViewHistory}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
          <div className="hidden lg:block">
            <RecordsTable
              records={records}
              onViewHistory={handleViewHistory}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </div>
        </>
      )}

      <VehicleHistorySheet
        vehicleId={selectedVehicleId}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
      />

      <EditServiceRecordDialog
        record={editingRecord}
        open={editOpen}
        onOpenChange={setEditOpen}
      />

      <DeleteServiceRecordDialog
        record={deletingRecord}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </div>
  )
}

interface EmptyStateProps {
  icon: React.ReactNode
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}

function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center">
      <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        {icon}
      </span>
      <h3 className="text-lg font-medium">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="mt-4 text-sm font-medium text-primary hover:underline"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}
