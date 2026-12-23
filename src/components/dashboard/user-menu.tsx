"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { signOut } from "next-auth/react"
import { Download, LogOut } from "lucide-react"

import {
  CURRENCIES,
  LOCALE_CURRENCY,
  formatDate,
  getInitials,
  type CurrencyCode,
} from "@/lib/utils/format"
import { setCurrency } from "@/lib/actions/settings"
import { useDict } from "@/i18n/context"
import type { Locale } from "@/i18n/types"
import { fmt } from "@/i18n/utils"
import { useCurrency } from "@/components/dashboard/currency-context"
import { promptInstall, useInstallMethod } from "@/components/install-provider"
import { stopPush } from "@/components/dashboard/push-toggle"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface UserMenuProps {
  name: string
  email: string
  locale: Locale
  /** Null when the currency follows the interface language. */
  currencyChoice: CurrencyCode | null
}

const AUTO = "auto"

export function UserMenu({ name, email, locale, currencyChoice }: UserMenuProps) {
  const router = useRouter()
  const { dict } = useDict()
  const { rates } = useCurrency()
  const u = dict.dashboard.userMenu
  const [isPending, startTransition] = useTransition()
  const installMethod = useInstallMethod()
  const [isIosHelpOpen, setIsIosHelpOpen] = useState(false)

  function handleCurrency(value: string) {
    startTransition(async () => {
      await setCurrency(value === AUTO ? null : (value as CurrencyCode))
      router.refresh()
    })
  }

  function handleInstall() {
    if (installMethod === "ios") setIsIosHelpOpen(true)
    else void promptInstall()
  }

  async function handleSignOut() {
    // The next person on this device must not get these reminders.
    await stopPush()
    await signOut({ redirect: false })
    router.push("/login")
    router.refresh()
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center gap-2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Avatar className="h-9 w-9">
            <AvatarFallback className="bg-primary/10 text-primary text-sm font-medium">
              {getInitials(name)}
            </AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="flex flex-col">
            <span className="font-medium">{name}</span>
            <span className="text-xs font-normal text-muted-foreground">
              {email}
            </span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
            {u.currency}
          </DropdownMenuLabel>
          <DropdownMenuRadioGroup value={currencyChoice ?? AUTO} onValueChange={handleCurrency}>
            <DropdownMenuRadioItem value={AUTO} disabled={isPending}>
              {fmt(u.currencyAuto, { currency: LOCALE_CURRENCY[locale] })}
            </DropdownMenuRadioItem>
            {CURRENCIES.map((code) => (
              <DropdownMenuRadioItem key={code} value={code} disabled={isPending}>
                {code}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
          <p className="px-2 pt-1 pb-2 text-xs text-muted-foreground">
            {fmt(u.currencyNote, { date: formatDate(rates.date) })}
          </p>
          <DropdownMenuSeparator />
          {installMethod && (
            <DropdownMenuItem onClick={handleInstall} className="cursor-pointer">
              <Download className="h-4 w-4" />
              {u.install}
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer">
            <LogOut className="h-4 w-4" />
            {dict.dashboard.userMenu.signOut}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={isIosHelpOpen} onOpenChange={setIsIosHelpOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{u.install}</DialogTitle>
            <DialogDescription>{u.installIosIntro}</DialogDescription>
          </DialogHeader>
          <ol className="list-decimal space-y-2 pl-5 text-base">
            <li>{u.installIosShare}</li>
            <li>{u.installIosAdd}</li>
            <li>{u.installIosConfirm}</li>
          </ol>
        </DialogContent>
      </Dialog>
    </>
  )
}
