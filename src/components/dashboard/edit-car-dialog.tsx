"use client"

import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { type OwnedVehicleInput } from "@/lib/validators/owned-vehicle"
import { updateOwnedVehicle } from "@/lib/actions/owned-vehicles"
import type { OwnedVehicle } from "@/lib/queries/owned-vehicles"
import { CarForm } from "@/components/dashboard/car-form"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface EditCarDialogProps {
  vehicle: OwnedVehicle | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

function toFormValues(vehicle: OwnedVehicle): OwnedVehicleInput {
  return {
    make: vehicle.make,
    model: vehicle.model,
    year: vehicle.year,
    licensePlate: vehicle.licensePlate,
  }
}

export function EditCarDialog({
  vehicle,
  open,
  onOpenChange,
}: EditCarDialogProps) {
  const router = useRouter()

  async function handleSubmit(values: OwnedVehicleInput): Promise<boolean> {
    if (!vehicle) return false

    const result = await updateOwnedVehicle(vehicle.id, values)

    if (!result.success) {
      toast.error(result.error)
      return false
    }

    toast.success("Car updated.")
    router.refresh()
    onOpenChange(false)
    return true
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit car</DialogTitle>
          <DialogDescription>
            Update the details for this vehicle.
          </DialogDescription>
        </DialogHeader>
        {vehicle && (
          <CarForm
            key={vehicle.id}
            defaultValues={toFormValues(vehicle)}
            submitLabel="Save changes"
            onSubmit={handleSubmit}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
