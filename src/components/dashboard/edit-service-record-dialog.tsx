"use client"

import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { type ServiceRecordInput } from "@/lib/validators/service-record"
import { updateServiceRecord } from "@/lib/actions/service-records"
import { fromMinorUnits, totalCost } from "@/lib/utils/format"
import type { ServiceRecordWithVehicle } from "@/lib/queries/service-records"
import { useDict } from "@/i18n/context"
import { useCurrency } from "@/components/dashboard/currency-context"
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
    mileage: record.mileage ?? undefined,
    laborCost: record.laborCost === null ? undefined : fromMinorUnits(record.laborCost),
    partsCost: record.partsCost === null ? undefined : fromMinorUnits(record.partsCost),
  }
}

export function EditServiceRecordDialog({
  record,
  open,
  onOpenChange,
}: EditServiceRecordDialogProps) {
  const router = useRouter()
  const { dict } = useDict()
  const { currency: displayCurrency } = useCurrency()
  const f = dict.dashboard.serviceForm
  // Logged costs are edited in their own currency, so saving never rounds them.
  const currency =
    record && totalCost(record.laborCost, record.partsCost) !== null
      ? record.currency
      : displayCurrency

  async function handleSubmit(values: ServiceRecordInput): Promise<boolean> {
    if (!record) return false

    const result = await updateServiceRecord(record.id, values, currency)

    if (!result.success) {
      toast.error(result.error)
      return false
    }

    toast.success(f.updated)
    router.refresh()
    onOpenChange(false)
    return true
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{f.editTitle}</DialogTitle>
          <DialogDescription>{f.editDescription}</DialogDescription>
        </DialogHeader>
        {record && (
          <ServiceRecordForm
            key={record.id}
            defaultValues={toFormValues(record)}
            currency={currency}
            submitLabel={dict.common.saveChanges}
            onSubmit={handleSubmit}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
