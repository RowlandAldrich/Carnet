"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

import { deleteCarDocument, saveCarDocument } from "@/lib/actions/car-documents"
import type { CarDocument, CarDocumentType } from "@/lib/queries/owned-vehicles"
import { toDateOnly } from "@/lib/utils/car-documents"
import { carDocumentSchema, type CarDocumentInput } from "@/lib/validators/car-document"
import { useDict } from "@/i18n/context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"

interface DocumentFormProps {
  vehicleId: string
  type: CarDocumentType
  document: CarDocument | null
  onDone: () => void
}

interface EditCarDocumentDialogProps extends Omit<DocumentFormProps, "onDone"> {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EditCarDocumentDialog({
  open,
  onOpenChange,
  ...form
}: EditCarDocumentDialogProps) {
  const { dict } = useDict()
  const d = dict.dashboard.carDocs

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{d.types[form.type].name}</DialogTitle>
          <DialogDescription>{d.editDescription}</DialogDescription>
        </DialogHeader>
        <DocumentForm key={form.type} {...form} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

function DocumentForm({ vehicleId, type, document, onDone }: DocumentFormProps) {
  const router = useRouter()
  const { dict } = useDict()
  const d = dict.dashboard.carDocs
  const [isPending, setIsPending] = useState(false)

  const form = useForm<CarDocumentInput>({
    resolver: zodResolver(carDocumentSchema),
    defaultValues: {
      expiresAt: document ? toDateOnly(document.expiresAt) : "",
      provider: document?.provider ?? "",
      reference: document?.reference ?? "",
    },
  })

  async function run(action: () => Promise<{ success: boolean }>, done: string) {
    setIsPending(true)
    const { success } = await action().catch(() => ({ success: false }))
    setIsPending(false)
    if (!success) {
      toast.error(d.failed)
      return
    }
    toast.success(done)
    router.refresh()
    onDone()
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit((values) =>
          run(() => saveCarDocument(vehicleId, type, values), d.saved)
        )}
        className="space-y-4"
      >
        <FormField
          control={form.control}
          name="expiresAt"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{type === "ROAD_TAX" ? d.dueDate : d.expiryDate}</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="provider"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{type === "RCA" ? d.insurer : d.issuer}</FormLabel>
              <FormControl>
                <Input maxLength={80} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="reference"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{d.reference}</FormLabel>
              <FormControl>
                <Input maxLength={60} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-between gap-2">
          {document ? (
            <Button
              type="button"
              variant="ghost"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              disabled={isPending}
              onClick={() => run(() => deleteCarDocument(vehicleId, type), d.removed)}
            >
              {dict.common.delete}
            </Button>
          ) : (
            <span />
          )}
          <Button type="submit" disabled={isPending}>
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {d.save}
          </Button>
        </div>
      </form>
    </Form>
  )
}
