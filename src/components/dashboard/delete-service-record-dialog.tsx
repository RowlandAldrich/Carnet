"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

import { deleteServiceRecord } from "@/lib/actions/service-records"
import type { ServiceRecordWithVehicle } from "@/lib/queries/service-records"
import { formatDate } from "@/lib/utils/format"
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

    toast.success("Service record deleted.")
    router.refresh()
    onOpenChange(false)
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete service record?</AlertDialogTitle>
          <AlertDialogDescription>
            {record ? (
              <>
                This permanently removes the {formatDate(record.serviceDate)}{" "}
                record for {record.vehicle.make} {record.vehicle.model} (
                {record.vehicle.licensePlate}). This action cannot be undone.
              </>
            ) : (
              "This action cannot be undone."
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm} disabled={isDeleting}>
            {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
