import { Logo } from "@/components/brand/logo"
import { UserMenu } from "@/components/dashboard/user-menu"

interface DashboardHeaderProps {
  name: string
  email: string
}

export function DashboardHeader({ name, email }: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <UserMenu name={name} email={email} />
      </div>
    </header>
  )
}
