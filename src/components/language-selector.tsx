"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { ChevronDown } from "lucide-react"

import { setLocale } from "@/lib/actions/locale"
import { LOCALES, LOCALE_LABELS, type Locale } from "@/i18n/types"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface LanguageSelectorProps {
  locale: Locale
}

export function LanguageSelector({ locale }: LanguageSelectorProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleLocaleChange(next: Locale) {
    if (next === locale) return
    startTransition(async () => {
      await setLocale(next)
      router.refresh()
    })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="gap-1 font-medium"
          disabled={isPending}
        >
          {locale.toUpperCase()}
          <ChevronDown className="h-3 w-3 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {LOCALES.map((l) => (
          <DropdownMenuItem
            key={l}
            onClick={() => handleLocaleChange(l)}
            className={l === locale ? "font-semibold" : ""}
          >
            {LOCALE_LABELS[l]}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
