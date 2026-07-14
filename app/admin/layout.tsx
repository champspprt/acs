import { redirect } from 'next/navigation'
import { isAdminAuthenticated } from '@/lib/auth'
import AdminSidebar from '@/components/admin/AdminSidebar'

interface AdminLayoutProps {
  children: React.ReactNode
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
  const isAuth = await isAdminAuthenticated()

  // If not authenticated, we just render the child (e.g. login page)
  if (!isAuth) {
    return <div className="min-h-screen bg-background flex flex-col">{children}</div>
  }

  return (
    <div className="dark min-h-screen bg-background text-foreground flex flex-col md:flex-row border-t border-border/25">
      <AdminSidebar />

      {/* Main Admin Area */}
      <main className="flex-1 p-6 md:p-10 max-w-7xl w-full mx-auto">
        {children}
      </main>
    </div>
  )
}
