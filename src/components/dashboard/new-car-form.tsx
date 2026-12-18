"use client"

import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { type OwnedVehicleInput } from "@/lib/validators/owned-vehicle"
import { createOwnedVehicle } from "@/lib/actions/owned-vehicles"
import { useDict } from "@/i18n/context"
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
  const { dict } = useDict()
  const m = dict.dashboard.myCars

  async function handleSubmit(values: OwnedVehicleInput): Promise<boolean> {
    const result = await createOwnedVehicle(values)

    if (!result.success) {
      toast.error(result.error)
      return false
    }

    toast.success(m.added)
    router.refresh()
    onCreated()
    return true
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{m.formTitle}</CardTitle>
        <CardDescription>{m.formDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        <CarForm
          defaultValues={defaultValues}
          submitLabel={m.addCar}
          onSubmit={handleSubmit}
          onCancel={onCancel}
        />
      </CardContent>
    </Card>
  )
}
