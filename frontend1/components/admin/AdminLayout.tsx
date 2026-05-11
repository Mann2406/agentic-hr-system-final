'use client'

// components/admin/AdminLayout.tsx

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Users, Briefcase, FileText,
  Clock, LogOut, ShieldCheck, Menu, X,
} from 'lucide-react'
import { useState } from 'react'

interface AdminLayoutProps {
  children: React.ReactNode
  onLogout: () => void
}

const navItems = [
  { label: 'Overview',     path: '/dashboard/admin',              icon: LayoutDashboard },
  { label: 'Users',        path: '/dashboard/admin/users',        icon: Users           },
  { label: 'Jobs',         path: '/dashboard/admin/jobs',         icon: Briefcase       },
  { label: 'Applications', path: '/dashboard/admin/applications', icon: FileText        },
  { label: 'Audit Log',    path: '/dashboard/admin/audit',        icon: Clock           },
]

// Admin uses amber accent to visually distinguish from HR's indigo
const ACCENT = 'oklch(0.78 0.16 85)'
const ACCENT_BG = 'oklch(0.78 0.16 85 / 0.15)'
const ACCENT_GLOW = '0 0 8px 1px oklch(0.78 0.16 85 / 0.5)'

export default function AdminLayout({ children, onLogout }: AdminLayoutProps) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  const isActive = (path: string) =>
    path === '/dashboard/admin' ? pathname === path : pathname.startsWith(path)

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo / Brand */}
      <div className="px-5 py-6 mb-2">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg, oklch(0.72 0.17 48), oklch(0.78 0.16 85))',
              boxShadow: '0 0 16px oklch(0.72 0.17 48 / 0.4)',
              animation: 'fade-in-scale 0.4s cubic-bezier(0.16,1,0.3,1) both',
            }}
          >
            <ShieldCheck className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground leading-none">Agentic HR</p>
            <p className="text-[11px] leading-none mt-0.5" style={{ color: ACCENT }}>
              Admin Console
            </p>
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
                `}
                style={{
                  background: active ? ACCENT_BG : 'transparent',
                  color: active ? ACCENT : undefined,
                }}
                onMouseEnter={e => {
                  if (!active) {
                    (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)'
                    ;(e.currentTarget as HTMLElement).style.color = 'oklch(0.94 0.008 250)'
                  }
                }}
                onMouseLeave={e => {
                  if (!active) {
                    (e.currentTarget as HTMLElement).style.background = 'transparent'
                    ;(e.currentTarget as HTMLElement).style.color = ''
                  }
                }}
              >
                {/* Active indicator bar */}
                {active && (
                  <span
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full"
                    style={{ background: ACCENT, boxShadow: ACCENT_GLOW }}
                  />
                )}
                <Icon
                  className="w-4 h-4 flex-shrink-0 transition-colors"
                  style={{ color: active ? ACCENT : undefined }}
                />
                <span className={active ? '' : 'text-muted-foreground'}>{item.label}</span>

                {!active && (
                  <span className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-150 bg-gradient-to-r from-white/0 via-white/3 to-white/0" />
                )}
              </div>
            </Link>
          )
        })}
      </nav>

      {/* Bottom — role badge + logout */}
      <div className="px-3 pb-5 pt-4 space-y-1">
        {/* Admin badge */}
        <div className="mx-3 mb-3 px-3 py-2 rounded-lg flex items-center gap-2"
          style={{ background: 'oklch(0.78 0.16 85 / 0.08)', border: '1px solid oklch(0.78 0.16 85 / 0.2)' }}>
          <ShieldCheck className="w-3.5 h-3.5 flex-shrink-0" style={{ color: ACCENT }} />
          <span className="text-xs font-medium" style={{ color: ACCENT }}>Admin access</span>
        </div>
        <div className="mx-2 h-px bg-border/40 mb-3" />
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/8 transition-all duration-150 group"
        >
          <LogOut className="w-4 h-4 flex-shrink-0 group-hover:text-destructive transition-colors" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen overflow-hidden bg-background">

      {/* Desktop Sidebar */}
      <aside
        className="gradient-sidebar w-60 flex-shrink-0 hidden md:flex flex-col"
        style={{
          borderRight: '1px solid oklch(0.22 0.016 258)',
          animation: 'slide-in-left 0.3s cubic-bezier(0.16,1,0.3,1) both',
        }}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-40"
          onClick={() => setMobileOpen(false)}
          style={{ background: 'oklch(0.08 0.01 260 / 0.7)', backdropFilter: 'blur(4px)' }}
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={`md:hidden fixed left-0 top-0 bottom-0 z-50 w-64 gradient-sidebar flex flex-col transition-transform duration-300 ease-out ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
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

      {/* Main Area */}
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
            <div className="w-6 h-6 rounded-md flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, oklch(0.72 0.17 48), oklch(0.78 0.16 85))' }}>
              <ShieldCheck className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm font-semibold">Admin Console</span>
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
          <div className="p-5 md:p-8 min-h-full animate-page-in" style={{ maxWidth: '1400px', margin: '0 auto' }}>
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}