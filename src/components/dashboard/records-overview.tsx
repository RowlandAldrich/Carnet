"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { NotebookPen, SearchX } from "lucide-react"

import type { ServiceRecordWithVehicle } from "@/lib/queries/service-records"
import { useDict } from "@/i18n/context"
import { Button } from "@/components/ui/button"
import { RecordsToolbar } from "@/components/dashboard/records-toolbar"
import { RecordCard } from "@/components/dashboard/record-card"
import { RecordsTable } from "@/components/dashboard/records-table"
import { VehicleHistorySheet } from "@/components/dashboard/vehicle-history-sheet"
import { EditServiceRecordDialog } from "@/components/dashboard/edit-service-record-dialog"
import { DeleteServiceRecordDialog } from "@/components/dashboard/delete-service-record-dialog"

interface RecordsOverviewProps {
  records: ServiceRecordWithVehicle[]
  makes: string[]
  justLoggedId?: string | null
  onAddRecord?: () => void
}

export function RecordsOverview({
  records,
  makes,
  justLoggedId,
  onAddRecord,
}: RecordsOverviewProps) {
  const searchParams = useSearchParams()
  const { dict } = useDict()
  const r = dict.dashboard.records

  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editingRecord, setEditingRecord] = useState<ServiceRecordWithVehicle | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [deletingRecord, setDeletingRecord] = useState<ServiceRecordWithVehicle | null>(null)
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
            title={r.noResults}
            description={r.noResultsDesc}
          />
        ) : (
          <EmptyState
            icon={<NotebookPen className="h-6 w-6" />}
            title={r.empty}
            description={r.emptyDesc}
            actionLabel={r.addRecord}
            onAction={onAddRecord}
          />
        )
      ) : (
        <>
          <div className="divide-y lg:hidden">
            {records.map((record) => (
              <RecordCard
                key={record.id}
                record={record}
                justLogged={record.id === justLoggedId}
                onViewHistory={handleViewHistory}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
          <div className="hidden lg:block">
            <RecordsTable
              records={records}
              justLoggedId={justLoggedId}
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

function EmptyState({ icon, title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="ruled-paper flex flex-col items-start rounded-[3px] border border-dashed px-6 py-12 sm:px-10">
      <span className="mb-3 text-muted-foreground">{icon}</span>
      <h3 className="text-[25px] font-bold">{title}</h3>
      <p className="mt-1 max-w-md text-muted-foreground">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} className="mt-5">
          {actionLabel}
        </Button>
      )}
    </div>
  )
}
