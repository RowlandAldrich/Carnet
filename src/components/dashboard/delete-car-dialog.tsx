"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

import { deleteOwnedVehicle } from "@/lib/actions/owned-vehicles"
import type { OwnedVehicle } from "@/lib/queries/owned-vehicles"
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

    toast.success("Car removed.")
    router.refresh()
    onOpenChange(false)
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove this car?</AlertDialogTitle>
          <AlertDialogDescription>
            {vehicle ? (
              <>
                This will remove the {vehicle.year} {vehicle.make}{" "}
                {vehicle.model} ({vehicle.licensePlate}) from your garage. This
                action cannot be undone.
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
            Remove
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
