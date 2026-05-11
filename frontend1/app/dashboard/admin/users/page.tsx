'use client'

// app/dashboard/admin/users/page.tsx

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { apiFetch } from '@/lib/api'
import { useAuth } from '@/hooks/useAuth'
import { Profile } from '@/lib/types'
import { toast } from 'sonner'
import AdminLayout from '@/components/admin/AdminLayout'
import { Skeleton } from '@/components/ui/skeleton'
import { StatusBadge } from '@/components/hr/StatusBadge'
import { Users, Search, UserCheck, ShieldCheck, Shield } from 'lucide-react'

const ACCENT = 'oklch(0.78 0.16 85)'

const roleConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  candidate:  { label: 'Candidate',   color: 'oklch(0.68 0.18 155)', icon: UserCheck  },
  hr_manager: { label: 'HR Manager',  color: 'oklch(0.62 0.19 264)', icon: ShieldCheck },
  admin:      { label: 'Admin',       color: ACCENT,                  icon: Shield     },
}

export default function AdminUsersPage() {
  const router = useRouter()
  const { isLoading, isAuthenticated, role, logout } = useAuth()
  const [users, setUsers] = useState<Profile[]>([])
  const [filtered, setFiltered] = useState<Profile[]>([])
  const [isLoadingUsers, setIsLoadingUsers] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('all')

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || role !== 'admin')) {
      router.push('/login')
    }
  }, [isLoading, isAuthenticated, role, router])

  useEffect(() => {
    if (isAuthenticated && role === 'admin') fetchUsers()
  }, [isAuthenticated, role])

  useEffect(() => {
    let result = users
    if (search) {
      const q = search.toLowerCase()
      result = result.filter(u =>
        (u.full_name ?? '').toLowerCase().includes(q) ||
        (u.email ?? '').toLowerCase().includes(q)
      )
    }
    if (roleFilter !== 'all') {
      result = result.filter(u => u.role === roleFilter)
    }
    setFiltered(result)
  }, [search, roleFilter, users])

  const fetchUsers = async () => {
    setIsLoadingUsers(true)
    try {
      const data = await apiFetch<Profile[]>('/api/v1/admin/users')
      setUsers(data)
      setFiltered(data)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to load users')
    } finally {
      setIsLoadingUsers(false)
    }
  }

  const counts = {
    all:        users.length,
    candidate:  users.filter(u => u.role === 'candidate').length,
    hr_manager: users.filter(u => u.role === 'hr_manager').length,
    admin:      users.filter(u => u.role === 'admin').length,
  }

  if (isLoading || !isAuthenticated) return <div className="min-h-screen bg-background" />

  return (
    <AdminLayout onLogout={logout}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <Users className="w-5 h-5" style={{ color: ACCENT }} />
            <h1 className="text-3xl font-bold tracking-tight">Users</h1>
          </div>
          <p className="text-muted-foreground mt-1">All registered users across the platform</p>
        </div>

        {/* Role filter tabs */}
        <div className="flex gap-2 flex-wrap">
          {(['all', 'candidate', 'hr_manager', 'admin'] as const).map(r => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150"
              style={{
                background: roleFilter === r ? `${ACCENT}18` : 'oklch(0.19 0.016 258)',
                border: `1px solid ${roleFilter === r ? `${ACCENT}40` : 'oklch(0.26 0.018 258)'}`,
                color: roleFilter === r ? ACCENT : 'oklch(0.55 0.01 255)',
              }}
            >
              {r === 'all' ? 'All' : r === 'hr_manager' ? 'HR Managers' : r.charAt(0).toUpperCase() + r.slice(1)}
              <span className="ml-1.5 opacity-60">
                {counts[r as keyof typeof counts]}
              </span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-lg text-sm placeholder:text-muted-foreground/50 outline-none focus:ring-2 transition-all"
            style={{
              background: 'oklch(0.19 0.016 258)',
              border: '1px solid oklch(0.26 0.018 258)',
              color: 'oklch(0.88 0.008 250)',
              ['--tw-ring-color' as string]: `${ACCENT}40`,
            }}
          />
        </div>

        {/* Table */}
        {isLoadingUsers ? (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div
            className="rounded-xl p-12 flex flex-col items-center gap-3 text-center"
            style={{ background: 'oklch(0.19 0.016 258)', border: '1px solid oklch(0.26 0.018 258)' }}
          >
            <Users className="w-8 h-8 text-muted-foreground" />
            <p className="text-sm font-medium text-foreground">No users found</p>
            <p className="text-xs text-muted-foreground">Try adjusting your search or filter</p>
          </div>
        ) : (
          <div
            className="rounded-xl overflow-hidden"
            style={{ border: '1px solid oklch(0.26 0.018 258)' }}
          >
            {/* Table header */}
            <div
              className="grid grid-cols-12 px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider"
              style={{ background: 'oklch(0.17 0.014 258)', borderBottom: '1px solid oklch(0.24 0.016 258)' }}
            >
              <div className="col-span-4">Name</div>
              <div className="col-span-4">Email</div>
              <div className="col-span-2">Role</div>
              <div className="col-span-2">Joined</div>
            </div>

            {/* Rows */}
            <div className="divide-y" style={{ ['--tw-divide-opacity' as string]: '1', borderColor: 'oklch(0.22 0.014 258)' }}>
              {filtered.map((user, i) => {
                const rc = roleConfig[user.role] ?? roleConfig.candidate
                const RoleIcon = rc.icon
                return (
                  <div
                    key={user.id}
                    className="grid grid-cols-12 px-4 py-3.5 items-center transition-colors duration-100"
                    style={{
                      background: i % 2 === 0 ? 'oklch(0.16 0.013 262)' : 'oklch(0.175 0.015 260)',
                      animationDelay: `${i * 0.03}s`,
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'oklch(0.22 0.020 264 / 0.5)')}
                    onMouseLeave={e => (e.currentTarget.style.background = i % 2 === 0 ? 'oklch(0.16 0.013 262)' : 'oklch(0.175 0.015 260)')}
                  >
                    {/* Name + avatar */}
                    <div className="col-span-4 flex items-center gap-2.5">
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                        style={{ background: `${rc.color}20`, color: rc.color, border: `1px solid ${rc.color}30` }}
                      >
                        {(user.full_name ?? user.email ?? '?').charAt(0).toUpperCase()}
                      </div>
                      <span className="text-sm font-medium text-foreground truncate">{user.full_name ?? '—'}</span>
                    </div>

                    {/* Email */}
                    <div className="col-span-4">
                      <span className="text-sm text-muted-foreground truncate">{user.email}</span>
                    </div>

                    {/* Role badge */}
                    <div className="col-span-2">
                      <span
                        className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium border"
                        style={{
                          background: `${rc.color}12`,
                          color: rc.color,
                          borderColor: `${rc.color}30`,
                        }}
                      >
                        <RoleIcon className="w-3 h-3" />
                        {rc.label}
                      </span>
                    </div>

                    {/* Joined */}
                    <div className="col-span-2">
                      <span className="text-xs text-muted-foreground">
                        {new Date(user.created_at).toLocaleDateString('en-US', {
                          day: 'numeric', month: 'short', year: 'numeric'
                        })}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Footer */}
            <div
              className="px-4 py-2.5 text-xs text-muted-foreground"
              style={{ background: 'oklch(0.17 0.014 258)', borderTop: '1px solid oklch(0.24 0.016 258)' }}
            >
              Showing {filtered.length} of {users.length} users
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}