"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"

import { resetPasswordSchema, type ResetPasswordInput } from "@/lib/validators/auth"
import { resetPassword } from "@/lib/actions/password-reset"
import { useDict } from "@/i18n/context"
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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"

interface ResetPasswordFormProps {
  token: string
  initiallyValid: boolean
}

export function ResetPasswordForm({ token, initiallyValid }: ResetPasswordFormProps) {
  const router = useRouter()
  const { dict } = useDict()
  const t = dict.auth.reset
  const [valid, setValid] = useState(initiallyValid)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token, password: "", confirmPassword: "" },
  })

  async function onSubmit(values: ResetPasswordInput) {
    setIsSubmitting(true)
    const result = await resetPassword(values)
    setIsSubmitting(false)

    if (!result.success) {
      // The link expired or was used meanwhile: show what to do next.
      setValid(false)
      return
    }
    router.push("/login?reset=1")
  }

  if (!valid) {
    return (
      <Card className="py-6 [--card-spacing:--spacing(6)]">
        <CardHeader className="space-y-1">
          <CardTitle className="text-[31px] font-bold">{t.invalidTitle}</CardTitle>
          <CardDescription className="text-[16px]">{t.invalidDesc}</CardDescription>
        </CardHeader>
        <CardFooter>
          <Button asChild className="w-full">
            <Link href="/forgot-password">{t.requestNew}</Link>
          </Button>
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
            id="reset-password-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.password}</FormLabel>
                  <FormControl>
                    <Input type="password" autoComplete="new-password" autoFocus {...field} />
                  </FormControl>
                  <FormDescription>{t.hint}</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.confirmPassword}</FormLabel>
                  <FormControl>
                    <Input type="password" autoComplete="new-password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </CardContent>
      <CardFooter>
        <Button
          type="submit"
          form="reset-password-form"
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {t.submit}
        </Button>
      </CardFooter>
    </Card>
  )
}
