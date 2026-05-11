// 'use client'

// import { useEffect } from 'react'
// import { useRouter } from 'next/navigation'
// import { useAuth } from '@/hooks/useAuth'
// import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
// import BrowseJobsTab from '@/components/candidate/BrowseJobsTab'
// import MyApplicationsTab from '@/components/candidate/MyApplicationsTab'
// import ChatTab from '@/components/candidate/ChatTab'
// import { Button } from '@/components/ui/button'

// export default function CandidateDashboard() {
//   const router = useRouter()
//   const { isLoading, isAuthenticated, role, logout } = useAuth()

//   useEffect(() => {
//     if (!isLoading && (!isAuthenticated || role !== 'candidate')) {
//       router.push('/login')
//     }
//   }, [isLoading, isAuthenticated, role, router])

//   if (isLoading || !isAuthenticated) {
//     return <div className="min-h-screen bg-background" />
//   }

//   return (
//     <div className="min-h-screen bg-background">
//       <div className="border-b border-border">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
//           <h1 className="text-2xl font-bold">Candidate Dashboard</h1>
//           <Button variant="outline" onClick={logout}>
//             Logout
//           </Button>
//         </div>
//       </div>

//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         <Tabs defaultValue="browse" className="w-full">
//           <TabsList className="grid w-full grid-cols-3">
//             <TabsTrigger value="browse">Browse Jobs</TabsTrigger>
//             <TabsTrigger value="applications">My Applications</TabsTrigger>
//             <TabsTrigger value="chat">AI Chat</TabsTrigger>
//           </TabsList>

//           <TabsContent value="browse" className="mt-6">
//             <BrowseJobsTab />
//           </TabsContent>

//           <TabsContent value="applications" className="mt-6">
//             <MyApplicationsTab />
//           </TabsContent>

//           <TabsContent value="chat" className="mt-6">
//             <ChatTab />
//           </TabsContent>
//         </Tabs>
//       </div>
//     </div>
//   )
// }









'use client'

// Replace: app/dashboard/candidate/page.tsx

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import BrowseJobsTab from '@/components/candidate/BrowseJobsTab'
import MyApplicationsTab from '@/components/candidate/MyApplicationsTab'
import ChatTab from '@/components/candidate/ChatTab'
import { Briefcase, FileText, MessageSquare, Zap, LogOut, Loader2 } from 'lucide-react'

export default function CandidateDashboard() {
  const router = useRouter()
  const { isLoading, isAuthenticated, role, logout } = useAuth()

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || role !== 'candidate')) {
      router.push('/login')
    }
  }, [isLoading, isAuthenticated, role, router])

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Background blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/3 w-[500px] h-[500px] rounded-full opacity-5"
          style={{ background: 'radial-gradient(circle, oklch(0.62 0.19 264), transparent 70%)', filter: 'blur(80px)' }} />
      </div>

      {/* Header */}
      <header
        className="sticky top-0 z-20 border-b border-border/50"
        style={{ background: 'oklch(0.13 0.012 260 / 0.92)', backdropFilter: 'blur(16px)' }}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg gradient-primary flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-sm font-semibold text-foreground">Agentic HR</span>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all duration-150"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      </header>

      {/* Page title */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-6 animate-page-in">
        <h1 className="text-2xl font-bold text-foreground">Candidate Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Find your next opportunity</p>
      </div>

      {/* Tabs */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-12">
        <Tabs defaultValue="browse" className="w-full">
          <TabsList
            className="grid grid-cols-3 w-full mb-6 p-1 rounded-xl h-auto"
            style={{
              background: 'oklch(0.17 0.014 258)',
              border: '1px solid oklch(0.24 0.016 258)',
            }}
          >
            {[
              { value: 'browse',       label: 'Browse Jobs',      icon: Briefcase     },
              { value: 'applications', label: 'My Applications',  icon: FileText      },
              { value: 'chat',         label: 'AI Chat',          icon: MessageSquare },
            ].map(tab => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="flex items-center gap-2 py-2.5 text-sm font-medium rounded-lg transition-all duration-150 data-[state=active]:text-foreground data-[state=inactive]:text-muted-foreground"
                style={{
                  ['--tw-data-active-bg' as string]: 'oklch(0.25 0.025 264)',
                }}
              >
                <tab.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="browse"       className="mt-0 animate-page-in"><BrowseJobsTab /></TabsContent>
          <TabsContent value="applications" className="mt-0 animate-page-in"><MyApplicationsTab /></TabsContent>
          <TabsContent value="chat"         className="mt-0 animate-page-in"><ChatTab /></TabsContent>
        </Tabs>
      </div>
    </div>
  )
}