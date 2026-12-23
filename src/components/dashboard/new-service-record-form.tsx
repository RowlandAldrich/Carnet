"use client"

import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { type ServiceRecordInput } from "@/lib/validators/service-record"
import { createServiceRecord } from "@/lib/actions/service-records"
import { useDict } from "@/i18n/context"
import { useCurrency } from "@/components/dashboard/currency-context"
import { ServiceRecordForm } from "@/components/dashboard/service-record-form"

interface NewServiceRecordFormProps {
  onCreated?: (id?: string) => void
}

function createDefaultValues(): ServiceRecordInput {
  return {
    make: "",
    model: "",
    year: new Date().getFullYear(),
    licensePlate: "",
    clientName: "",
    description: "",
    serviceDate: new Date(),
  }
}

export function NewServiceRecordForm({ onCreated }: NewServiceRecordFormProps) {
  const router = useRouter()
  const { dict } = useDict()
  const { currency } = useCurrency()
  const f = dict.dashboard.serviceForm

  async function handleSubmit(values: ServiceRecordInput): Promise<boolean> {
    const result = await createServiceRecord(values, currency)

    if (!result.success) {
      toast.error(result.error)
      return false
    }

    toast.success(f.added)
    router.refresh()
    onCreated?.(result.id)
    return true
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="space-y-1">
        <h2 className="text-[25px] font-bold">{f.newTitle}</h2>
        <p className="max-w-[70ch] text-muted-foreground">{f.newDescription}</p>
      </div>
      <ServiceRecordForm
        defaultValues={createDefaultValues()}
        currency={currency}
        submitLabel={f.saveRecord}
        onSubmit={handleSubmit}
        resetOnSuccess
      />
    </div>
  )
}
