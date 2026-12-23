"use client"

import { useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { CalendarIcon, Loader2 } from "lucide-react"

import {
  serviceRecordSchema,
  type ServiceRecordInput,
} from "@/lib/validators/service-record"
import { formatDate, formatMoney, toMinorUnits, type CurrencyCode } from "@/lib/utils/format"
import { cn } from "@/lib/utils"
import { useDict } from "@/i18n/context"
import { fmt } from "@/i18n/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"

/** Props for a number input whose empty state maps to `undefined`. */
function numberInputProps(field: {
  name: string
  value: number | undefined
  onChange: (value: number | undefined) => void
  onBlur: () => void
  ref: React.Ref<HTMLInputElement>
}) {
  return {
    type: "number" as const,
    name: field.name,
    ref: field.ref,
    onBlur: field.onBlur,
    value: field.value === undefined || Number.isNaN(field.value) ? "" : field.value,
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      const next = event.target.valueAsNumber
      field.onChange(Number.isNaN(next) ? undefined : next)
    },
  }
}

interface ServiceRecordFormProps {
  defaultValues: ServiceRecordInput
  /** Currency the costs are entered in. */
  currency: CurrencyCode
  submitLabel: string
  onSubmit: (values: ServiceRecordInput) => Promise<boolean>
  resetOnSuccess?: boolean
}

export function ServiceRecordForm({
  defaultValues,
  currency,
  submitLabel,
  onSubmit,
  resetOnSuccess = false,
}: ServiceRecordFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { dict, locale } = useDict()
  const f = dict.dashboard.serviceForm
  const c = dict.common
  // Forint amounts are whole numbers in practice.
  const costStep = currency === "HUF" ? 1 : 0.01

  const form = useForm<ServiceRecordInput>({
    resolver: zodResolver(serviceRecordSchema),
    defaultValues,
  })

  const [laborCost, partsCost] = useWatch({
    control: form.control,
    name: ["laborCost", "partsCost"],
  })
  const hasCost = laborCost !== undefined || partsCost !== undefined
  const total = toMinorUnits(laborCost ?? 0) + toMinorUnits(partsCost ?? 0)

  async function handleSubmit(values: ServiceRecordInput) {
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
                <FormLabel>{f.make}</FormLabel>
                <FormControl>
                  <Input placeholder={f.makePlaceholder} {...field} />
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
                <FormLabel>{f.model}</FormLabel>
                <FormControl>
                  <Input placeholder={f.modelPlaceholder} {...field} />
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
                <FormLabel>{f.year}</FormLabel>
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
                <FormLabel>{f.licensePlate}</FormLabel>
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
          <FormField
            control={form.control}
            name="clientName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{f.clientName}</FormLabel>
                <FormControl>
                  <Input placeholder={f.clientPlaceholder} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="serviceDate"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>{f.serviceDate}</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        type="button"
                        variant="outline"
                        className={cn(
                          "justify-start text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="h-4 w-4" />
                        {field.value ? formatDate(field.value) : c.pickDate}
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={(date) => date && field.onChange(date)}
                      disabled={(date) => date > new Date()}
                      autoFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormField
            control={form.control}
            name="mileage"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{f.mileage}</FormLabel>
                <div className="relative">
                  <FormControl>
                    <Input
                      {...numberInputProps(field)}
                      inputMode="numeric"
                      min={0}
                      step={1}
                      placeholder={f.optional}
                      className="pr-10 tabular-nums"
                    />
                  </FormControl>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground"
                  >
                    km
                  </span>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="laborCost"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{fmt(f.laborCost, { currency })}</FormLabel>
                <FormControl>
                  <Input
                    {...numberInputProps(field)}
                    inputMode="decimal"
                    min={0}
                    step={costStep}
                    placeholder={f.optional}
                    className="tabular-nums"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="partsCost"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{fmt(f.partsCost, { currency })}</FormLabel>
                <FormControl>
                  <Input
                    {...numberInputProps(field)}
                    inputMode="decimal"
                    min={0}
                    step={costStep}
                    placeholder={f.optional}
                    className="tabular-nums"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        {hasCost && (
          <p className="text-right font-heading text-[20px] font-semibold tabular-nums" aria-live="polite">
            {fmt(f.total, { amount: formatMoney(total, currency, locale) })}
          </p>
        )}
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{f.workPerformed}</FormLabel>
              <FormControl>
                <Textarea
                  rows={4}
                  placeholder={f.descriptionPlaceholder}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitLabel}
          </Button>
        </div>
      </form>
    </Form>
  )
}
