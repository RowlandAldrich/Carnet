"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"

import {
  ownedVehicleSchema,
  type OwnedVehicleInput,
} from "@/lib/validators/owned-vehicle"
import { useDict } from "@/i18n/context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"

interface CarFormProps {
  defaultValues: OwnedVehicleInput
  submitLabel: string
  onSubmit: (values: OwnedVehicleInput) => Promise<boolean>
  onCancel?: () => void
  resetOnSuccess?: boolean
}

export function CarForm({
  defaultValues,
  submitLabel,
  onSubmit,
  onCancel,
  resetOnSuccess = false,
}: CarFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { dict } = useDict()
  const m = dict.dashboard.myCars
  const c = dict.common

  const form = useForm<OwnedVehicleInput>({
    resolver: zodResolver(ownedVehicleSchema),
    defaultValues,
  })

  async function handleSubmit(values: OwnedVehicleInput) {
    setIsSubmitting(true)
    const success = await onSubmit(values)
    setIsSubmitting(false)

    if (success && resetOnSuccess) {
      form.reset(defaultValues)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="make"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{m.make}</FormLabel>
                <FormControl>
                  <Input placeholder="Toyota" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="model"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{m.model}</FormLabel>
                <FormControl>
                  <Input placeholder="Camry" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="year"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{m.year}</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    inputMode="numeric"
                    placeholder="2020"
                    name={field.name}
                    ref={field.ref}
                    onBlur={field.onBlur}
                    value={Number.isNaN(field.value) ? "" : field.value}
                    onChange={(event) => {
                      const next = event.target.valueAsNumber
                      field.onChange(Number.isNaN(next) ? undefined : next)
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="licensePlate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{m.licensePlate}</FormLabel>
                <FormControl>
                  <Input
                    placeholder="ABC-1234"
                    className="uppercase"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="flex justify-end gap-2">
          {onCancel && (
            <Button type="button" variant="ghost" onClick={onCancel}>
              {c.cancel}
            </Button>
          )}
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitLabel}
          </Button>
        </div>
      </form>
    </Form>
  )
}
