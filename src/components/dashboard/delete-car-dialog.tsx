"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

import { deleteOwnedVehicle } from "@/lib/actions/owned-vehicles"
import type { OwnedVehicle } from "@/lib/queries/owned-vehicles"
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

interface DeleteCarDialogProps {
  vehicle: OwnedVehicle | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function DeleteCarDialog({
  vehicle,
  open,
  onOpenChange,
}: DeleteCarDialogProps) {
  const router = useRouter()
  const { dict } = useDict()
  const m = dict.dashboard.myCars
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleConfirm(event: React.MouseEvent) {
    event.preventDefault()
    if (!vehicle) return

    setIsDeleting(true)
    const result = await deleteOwnedVehicle(vehicle.id)
    setIsDeleting(false)

    if (!result.success) {
      toast.error(result.error)
      return
    }

    toast.success(m.removed)
    router.refresh()
    onOpenChange(false)
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{m.deleteTitle}</AlertDialogTitle>
          <AlertDialogDescription>
            {vehicle
              ? fmt(m.deleteDescription, {
                  year: vehicle.year,
                  make: vehicle.make,
                  model: vehicle.model,
                  plate: vehicle.licensePlate,
                })
              : m.deleteFallback}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>
            {dict.common.cancel}
          </AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm} disabled={isDeleting}>
            {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
            {m.deleteConfirm}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
