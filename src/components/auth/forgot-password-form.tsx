"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

import { forgotPasswordSchema, type ForgotPasswordInput } from "@/lib/validators/auth"
import { requestPasswordReset } from "@/lib/actions/password-reset"
import { useDict } from "@/i18n/context"
import { fmt } from "@/i18n/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"

const RESEND_SECONDS = 60

export function ForgotPasswordForm() {
  const { dict } = useDict()
  const t = dict.auth.forgot
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  })

  useEffect(() => {
    if (cooldown <= 0) return
    const id = setTimeout(() => setCooldown((s) => s - 1), 1000)
    return () => clearTimeout(id)
  }, [cooldown])

  async function send(email: string) {
    setIsSubmitting(true)
    const result = await requestPasswordReset({ email })
    setIsSubmitting(false)

    if (!result.success) {
      toast.error(t.error)
      return
    }
    setSentTo(email)
    setCooldown(RESEND_SECONDS)
  }

  const backLink = (
    <Link href="/login" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
      {t.back}
    </Link>
  )

  if (sentTo) {
    return (
      <Card className="py-6 [--card-spacing:--spacing(6)]">
        <CardHeader className="space-y-1">
          <CardTitle className="text-[31px] font-bold">{t.sentTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-[16px]" aria-live="polite">
            {fmt(t.sentDesc, { email: sentTo })}
          </p>
        </CardContent>
        <CardFooter className="flex flex-col items-start gap-4">
          <Button
            variant="outline"
            className="w-full"
            disabled={cooldown > 0 || isSubmitting}
            onClick={() => send(sentTo)}
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {cooldown > 0 ? fmt(t.resendIn, { s: cooldown }) : t.resend}
          </Button>
          {backLink}
        </CardFooter>
      </Card>
    )
  }

  return (
    <Card className="py-6 [--card-spacing:--spacing(6)]">
      <CardHeader className="space-y-1">
        <CardTitle className="text-[31px] font-bold">{t.title}</CardTitle>
        <CardDescription>{t.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            id="forgot-password-form"
            onSubmit={form.handleSubmit((values) => send(values.email))}
          >
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.email}</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      autoFocus
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </CardContent>
      <CardFooter className="flex flex-col items-start gap-4">
        <Button
          type="submit"
          form="forgot-password-form"
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {t.submit}
        </Button>
        {backLink}
      </CardFooter>
    </Card>
  )
}
