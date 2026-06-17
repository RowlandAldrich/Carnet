"use client"

import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { type ServiceRecordInput } from "@/lib/validators/service-record"
import { createServiceRecord } from "@/lib/actions/service-records"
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

  async function handleSubmit(values: ServiceRecordInput): Promise<boolean> {
    const result = await createServiceRecord(values)

    if (!result.success) {
      toast.error(result.error)
      return false
    }

    toast.success("Service record added.")
    router.refresh()
    onCreated?.()
    return true
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>New service record</CardTitle>
        <CardDescription>
          Log the work performed. Vehicles are matched by license plate, so
          repeat visits build a full history automatically.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ServiceRecordForm
          defaultValues={createDefaultValues()}
          submitLabel="Save record"
          onSubmit={handleSubmit}
          resetOnSuccess
        />
      </CardContent>
    </Card>
  )
}
