"use client"

import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { type OwnedVehicleInput } from "@/lib/validators/owned-vehicle"
import { createOwnedVehicle } from "@/lib/actions/owned-vehicles"
import { CarForm } from "@/components/dashboard/car-form"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const defaultValues: OwnedVehicleInput = {
  make: "",
  model: "",
  year: new Date().getFullYear(),
  licensePlate: "",
}

interface NewCarFormProps {
  onCreated: () => void
  onCancel: () => void
}

export function NewCarForm({ onCreated, onCancel }: NewCarFormProps) {
  const router = useRouter()

  async function handleSubmit(values: OwnedVehicleInput): Promise<boolean> {
    const result = await createOwnedVehicle(values)

    if (!result.success) {
      toast.error(result.error)
      return false
    }

    toast.success("Car added.")
    router.refresh()
    onCreated()
    return true
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add a car</CardTitle>
        <CardDescription>
          Register one of your household vehicles.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <CarForm
          defaultValues={defaultValues}
          submitLabel="Add car"
          onSubmit={handleSubmit}
          onCancel={onCancel}
        />
      </CardContent>
    </Card>
  )
}
