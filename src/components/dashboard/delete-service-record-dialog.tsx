"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

import { deleteServiceRecord } from "@/lib/actions/service-records"
import type { ServiceRecordWithVehicle } from "@/lib/queries/service-records"
import { formatDate } from "@/lib/utils/format"
import { fmt } from "@/i18n/dictionaries"
import { useDict } from "@/i18n/context"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface DeleteServiceRecordDialogProps {
  record: ServiceRecordWithVehicle | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function DeleteServiceRecordDialog({
  record,
  open,
  onOpenChange,
}: DeleteServiceRecordDialogProps) {
  const router = useRouter()
  const { dict } = useDict()
  const d = dict.dashboard.deleteRecord
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleConfirm(event: React.MouseEvent) {
    event.preventDefault()
    if (!record) return

    setIsDeleting(true)
    const result = await deleteServiceRecord(record.id)
    setIsDeleting(false)

    if (!result.success) {
      toast.error(result.error)
      return
    }

    toast.success(d.deleted)
    router.refresh()
    onOpenChange(false)
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{d.title}</AlertDialogTitle>
          <AlertDialogDescription>
            {record
              ? fmt(d.description, {
                  date: formatDate(record.serviceDate),
                  vehicle: `${record.vehicle.make} ${record.vehicle.model}`,
                  plate: record.vehicle.licensePlate,
                })
              : d.fallback}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>{dict.common.cancel}</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm} disabled={isDeleting}>
            {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
            {d.confirm}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
