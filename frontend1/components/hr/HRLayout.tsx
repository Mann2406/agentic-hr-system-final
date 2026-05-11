// 'use client'

// import Link from 'next/link'
// import { usePathname } from 'next/navigation'
// import { Button } from '@/components/ui/button'
// import { BarChart3, Briefcase, FileText, Clock } from 'lucide-react'

// interface HRLayoutProps {
//   children: React.ReactNode
//   onLogout: () => void
// }

// export default function HRLayout({ children, onLogout }: HRLayoutProps) {
//   const pathname = usePathname()

//   const isActive = (path: string) => {
//     if (path === '/dashboard/hr') {
//       return pathname === path
//     }
//     return pathname.startsWith(path)
//   }

//   const navItems = [
//     { label: 'Overview', path: '/dashboard/hr', icon: BarChart3 },
//     { label: 'Jobs', path: '/dashboard/hr/jobs', icon: Briefcase },
//     { label: 'Applications', path: '/dashboard/hr/applications', icon: FileText },
//     { label: 'Audit Log', path: '/dashboard/hr/audit', icon: Clock },
//   ]

//   return (
//     <div className="flex h-screen bg-background">
//       {/* Sidebar */}
//       <aside className="w-64 border-r border-border bg-card hidden md:flex flex-col">
//         <div className="p-6 border-b border-border">
//           <h2 className="text-xl font-bold">HR Dashboard</h2>
//         </div>

//         <nav className="flex-1 p-4 space-y-2">
//           {navItems.map((item) => {
//             const Icon = item.icon
//             return (
//               <Link key={item.path} href={item.path}>
//                 <button
//                   className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
//                     isActive(item.path)
//                       ? 'bg-primary text-primary-foreground'
//                       : 'text-muted-foreground hover:bg-muted'
//                   }`}
//                 >
//                   <Icon className="w-5 h-5" />
//                   <span>{item.label}</span>
//                 </button>
//               </Link>
//             )
//           })}
//         </nav>

//         <div className="p-4 border-t border-border">
//           <Button variant="outline" className="w-full" onClick={onLogout}>
//             Logout
//           </Button>
//         </div>
//       </aside>

//       {/* Mobile Header */}
//       <div className="md:hidden w-full border-b border-border bg-card">
//         <div className="p-4 flex items-center justify-between">
//           <h2 className="text-lg font-bold">HR Dashboard</h2>
//           <Button variant="outline" onClick={onLogout}>
//             Logout
//           </Button>
//         </div>
//       </div>

//       {/* Main Content */}
//       <main className="flex-1 overflow-auto">
//         <div className="p-6 md:p-8">
//           {children}
//         </div>
//       </main>
//     </div>
//   )
// }






'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BarChart3, Briefcase, FileText, Clock, LogOut, Zap, Menu, X } from 'lucide-react'
import { useState } from 'react'

interface HRLayoutProps {
  children: React.ReactNode
  onLogout: () => void
}

const navItems = [
  { label: 'Overview',     path: '/dashboard/hr',              icon: BarChart3 },
  { label: 'Jobs',         path: '/dashboard/hr/jobs',         icon: Briefcase },
  { label: 'Applications', path: '/dashboard/hr/applications', icon: FileText  },
  { label: 'Audit Log',    path: '/dashboard/hr/audit',        icon: Clock     },
]

export default function HRLayout({ children, onLogout }: HRLayoutProps) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  const isActive = (path: string) =>
    path === '/dashboard/hr' ? pathname === path : pathname.startsWith(path)

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo / Brand */}
      <div className="px-5 py-6 mb-2">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center glow-primary flex-shrink-0"
            style={{ animation: 'fade-in-scale 0.4s cubic-bezier(0.16,1,0.3,1) both' }}
          >
            <Zap className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground leading-none">Agentic HR</p>
            <p className="text-[11px] text-muted-foreground mt-0.5 leading-none">Management System</p>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="mx-5 h-px bg-border/50 mb-4" />

      {/* Nav label */}
      <p className="px-5 text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2">
        Navigation
      </p>

      {/* Nav items */}
      <nav className="flex-1 px-3 space-y-0.5">
        {navItems.map((item, i) => {
          const Icon = item.icon
          const active = isActive(item.path)
          return (
            <Link
              key={item.path}
              href={item.path}
              onClick={() => setMobileOpen(false)}
              style={{ animationDelay: `${i * 0.06}s` }}
              className="animate-slide-left block"
            >
              <div
                className={`
                  relative flex items-center gap-3 px-3 py-2.5 rounded-lg
                  text-sm font-medium transition-all duration-150 group
                  ${active
                    ? 'bg-primary/15 text-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                  }
                `}
              >
                {/* Active indicator bar */}
                {active && (
                  <span
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full bg-primary"
                    style={{ boxShadow: '0 0 8px 1px var(--primary)' }}
                  />
                )}

                <Icon
                  className={`w-4 h-4 flex-shrink-0 transition-colors ${
                    active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'
                  }`}
                />
                <span>{item.label}</span>

                {/* Hover shimmer */}
                {!active && (
                  <span className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-150 bg-gradient-to-r from-white/0 via-white/3 to-white/0" />
                )}
              </div>
            </Link>
          )
        })}
      </nav>

      {/* Bottom section */}
      <div className="px-3 pb-5 pt-4 space-y-1">
        <div className="mx-2 h-px bg-border/40 mb-3" />
        <button
          onClick={onLogout}
          className="
            w-full flex items-center gap-3 px-3 py-2.5 rounded-lg
            text-sm font-medium text-muted-foreground
            hover:text-destructive hover:bg-destructive/8
            transition-all duration-150 group
          "
        >
          <LogOut className="w-4 h-4 flex-shrink-0 group-hover:text-destructive transition-colors" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen overflow-hidden bg-background">

      {/* ── Desktop Sidebar ── */}
      <aside
        className="gradient-sidebar w-60 flex-shrink-0 hidden md:flex flex-col"
        style={{
          borderRight: '1px solid oklch(0.22 0.016 258)',
          animation: 'slide-in-left 0.3s cubic-bezier(0.16,1,0.3,1) both',
        }}
      >
        <SidebarContent />
      </aside>

      {/* ── Mobile Overlay ── */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-40"
          onClick={() => setMobileOpen(false)}
          style={{ background: 'oklch(0.08 0.01 260 / 0.7)', backdropFilter: 'blur(4px)' }}
        />
      )}

      {/* ── Mobile Sidebar (slide-in) ── */}
      <aside
        className={`
          md:hidden fixed left-0 top-0 bottom-0 z-50 w-64 gradient-sidebar flex flex-col
          transition-transform duration-300 ease-out
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
        style={{ borderRight: '1px solid oklch(0.22 0.016 258)' }}
      >
        <button
          onClick={() => setMobileOpen(false)}
          className="absolute top-4 right-4 p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
        <SidebarContent />
      </aside>

      {/* ── Main Area ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Mobile topbar */}
        <header
          className="md:hidden flex items-center justify-between px-4 py-3 border-b border-border/50 flex-shrink-0"
          style={{ background: 'oklch(0.13 0.012 260 / 0.95)', backdropFilter: 'blur(12px)' }}
        >
          <button
            onClick={() => setMobileOpen(true)}
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md gradient-primary flex items-center justify-center">
              <Zap className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm font-semibold">Agentic HR</span>
          </div>
          <button
            onClick={onLogout}
            className="p-1.5 rounded-md text-muted-foreground hover:text-destructive transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div
            className="p-5 md:p-8 min-h-full animate-page-in"
            style={{ maxWidth: '1400px', margin: '0 auto' }}
          >
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}