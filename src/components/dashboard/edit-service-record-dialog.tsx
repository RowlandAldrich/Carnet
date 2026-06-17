"use client"

import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { type ServiceRecordInput } from "@/lib/validators/service-record"
import { updateServiceRecord } from "@/lib/actions/service-records"
import type { ServiceRecordWithVehicle } from "@/lib/queries/service-records"
import { ServiceRecordForm } from "@/components/dashboard/service-record-form"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface EditServiceRecordDialogProps {
  record: ServiceRecordWithVehicle | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

function toFormValues(record: ServiceRecordWithVehicle): ServiceRecordInput {
  return {
    make: record.vehicle.make,
    model: record.vehicle.model,
    year: record.vehicle.year,
    licensePlate: record.vehicle.licensePlate,
    clientName: record.clientName,
    description: record.description,
    serviceDate: new Date(record.serviceDate),
  }
}

export function EditServiceRecordDialog({
  record,
  open,
  onOpenChange,
}: EditServiceRecordDialogProps) {
  const router = useRouter()

  async function handleSubmit(values: ServiceRecordInput): Promise<boolean> {
    if (!record) return false

    const result = await updateServiceRecord(record.id, values)

    if (!result.success) {
      toast.error(result.error)
      return false
    }

    toast.success("Service record updated.")
    router.refresh()
    onOpenChange(false)
    return true
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit service record</DialogTitle>
          <DialogDescription>
            Update the vehicle, client, or work details. Changing the license
            plate re-matches the record to the corresponding vehicle.
          </DialogDescription>
        </DialogHeader>
        {record && (
          <ServiceRecordForm
            key={record.id}
            defaultValues={toFormValues(record)}
            submitLabel="Save changes"
            onSubmit={handleSubmit}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
