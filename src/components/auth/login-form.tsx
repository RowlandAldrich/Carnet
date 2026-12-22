"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { signIn } from "next-auth/react"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

import { loginSchema, type LoginInput } from "@/lib/validators/auth"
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"

export function LoginForm({ resetDone = false }: { resetDone?: boolean }) {
  const router = useRouter()
  const { dict } = useDict()
  const t = dict.auth.login
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Arriving from a successful password reset. The ref keeps the toast to one
  // even when effects run twice in development.
  const resetToastShown = useRef(false)
  useEffect(() => {
    if (!resetDone || resetToastShown.current) return
    resetToastShown.current = true
    toast.success(t.resetDone)
    router.replace("/login", { scroll: false })
  }, [resetDone, router, t.resetDone])

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  })

  async function onSubmit(values: LoginInput) {
    setIsSubmitting(true)
    const result = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    })
    setIsSubmitting(false)

    if (!result || result.error) {
      toast.error(t.error)
      return
    }

    toast.success(t.success)
    router.push("/dashboard")
    router.refresh()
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
            id="login-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4"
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
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem className="relative">
                  <FormLabel>{t.password}</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      autoComplete="current-password"
                      placeholder="••••••••"
                      {...field}
                    />
                  </FormControl>
                  {/* Sits beside the label, but follows the field in Tab order. */}
                  <Link
                    href="/forgot-password"
                    className="absolute top-0 right-0 text-[13px] leading-none font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {t.forgot}
                  </Link>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </CardContent>
      <CardFooter className="flex flex-col gap-4">
        <Button
          type="submit"
          form="login-form"
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {t.submit}
        </Button>
        <p className="text-sm text-muted-foreground">
          {t.noAccount}{" "}
          <Link
            href="/signup"
            className="font-medium text-primary hover:underline"
          >
            {t.createOne}
          </Link>
        </p>
      </CardFooter>
    </Card>
  )
}
