"use client"

import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { type ServiceRecordInput } from "@/lib/validators/service-record"
import { createServiceRecord } from "@/lib/actions/service-records"
import { useDict } from "@/i18n/context"
import { ServiceRecordForm } from "@/components/dashboard/service-record-form"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

interface NewServiceRecordFormProps {
  onCreated?: () => void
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
  const f = dict.dashboard.serviceForm

  async function handleSubmit(values: ServiceRecordInput): Promise<boolean> {
    const result = await createServiceRecord(values)

    if (!result.success) {
      toast.error(result.error)
      return false
    }

    toast.success(f.added)
    router.refresh()
    onCreated?.()
    return true
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{f.newTitle}</CardTitle>
        <CardDescription>{f.newDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        <ServiceRecordForm
          defaultValues={createDefaultValues()}
          submitLabel={f.saveRecord}
          onSubmit={handleSubmit}
          resetOnSuccess
        />
      </CardContent>
    </Card>
  )
}
