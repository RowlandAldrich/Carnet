"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { signOut } from "next-auth/react"
import { LogOut } from "lucide-react"

import { getInitials, type CurrencyCode } from "@/lib/utils/format"
import { setCurrency } from "@/lib/actions/settings"
import { useDict } from "@/i18n/context"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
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
  currency: CurrencyCode
}

const CURRENCIES: CurrencyCode[] = ["RON", "HUF", "EUR"]

export function UserMenu({ name, email, currency }: UserMenuProps) {
  const router = useRouter()
  const { dict } = useDict()
  const u = dict.dashboard.userMenu
  const [isPending, startTransition] = useTransition()

  function handleCurrency(value: string) {
    startTransition(async () => {
      await setCurrency(value as CurrencyCode)
      router.refresh()
    })
  }

  async function handleSignOut() {
    await signOut({ redirect: false })
    router.push("/login")
    router.refresh()
  }

  return (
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
        <DropdownMenuRadioGroup value={currency} onValueChange={handleCurrency}>
          {CURRENCIES.map((code) => (
            <DropdownMenuRadioItem key={code} value={code} disabled={isPending}>
              {code}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <p className="px-2 pt-1 pb-2 text-xs text-muted-foreground">{u.currencyNote}</p>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer">
          <LogOut className="h-4 w-4" />
          {dict.dashboard.userMenu.signOut}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
