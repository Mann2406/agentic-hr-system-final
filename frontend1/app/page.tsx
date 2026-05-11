// 'use client'

// import { useEffect } from 'react'
// import { useRouter } from 'next/navigation'
// import { useAuth } from '@/hooks/useAuth'

// export default function Home() {
//   const router = useRouter()
//   const { isLoading, isAuthenticated, role } = useAuth()

//   useEffect(() => {
//     if (!isLoading) {
//       if (isAuthenticated) {
//         // User is logged in, redirect to appropriate dashboard
//         if (role === 'hr' || role === 'admin') {
//           router.push('/dashboard/hr')
//         } else {
//           router.push('/dashboard/candidate')
//         }
//       } else {
//         // User is not logged in, redirect to login
//         router.push('/login')
//       }
//     }
//   }, [isLoading, isAuthenticated, role, router])

//   return <div className="min-h-screen bg-background" />
// }


// 'use client'

// // app/page.tsx — Replace your existing root page.tsx with this file
// // This IS the landing page. It redirects logged-in users automatically.

// import { useEffect, useRef, useState } from 'react'
// import { useRouter } from 'next/navigation'
// import Link from 'next/link'
// import {
//   Zap, Brain, Calendar, FileCheck, Shield, ArrowRight,
//   BarChart3, Users, Clock, CheckCircle, ChevronRight,
// } from 'lucide-react'

// // ── Animated background canvas ────────────────────────────────────────────
// function AnimatedBackground() {
//   const canvasRef = useRef<HTMLCanvasElement>(null)

//   useEffect(() => {
//     const canvas = canvasRef.current
//     if (!canvas) return
//     const ctx = canvas.getContext('2d')
//     if (!ctx) return

//     let animId: number
//     let time = 0

//     const resize = () => {
//       canvas.width  = window.innerWidth
//       canvas.height = window.innerHeight
//     }
//     resize()
//     window.addEventListener('resize', resize)

//     // Floating orb config
//     const orbs = [
//       { x: 0.72, y: 0.18, r: 420, color: 'rgba(80, 60, 200, 0.13)', dx: 0.00012, dy: 0.00008 },
//       { x: 0.15, y: 0.72, r: 380, color: 'rgba(20, 120, 80, 0.10)',  dx: -0.00010, dy: 0.00006 },
//       { x: 0.50, y: 0.40, r: 300, color: 'rgba(60, 40, 160, 0.08)',  dx: 0.00007,  dy: -0.00009 },
//       { x: 0.85, y: 0.80, r: 260, color: 'rgba(100, 80, 220, 0.07)', dx: -0.00008, dy: -0.00005 },
//     ]

//     const draw = () => {
//       time++
//       ctx.clearRect(0, 0, canvas.width, canvas.height)

//       // Base gradient matching the provided CSS
//       const base = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
//       base.addColorStop(0, 'rgb(33, 20, 105)')
//       base.addColorStop(1, 'rgb(1, 15, 13)')
//       ctx.fillStyle = base
//       ctx.fillRect(0, 0, canvas.width, canvas.height)

//       // Animated radial orbs
//       orbs.forEach((orb, i) => {
//         const wobble = Math.sin(time * 0.008 + i * 1.3) * 0.04
//         const cx = (orb.x + Math.sin(time * orb.dx * 1000 + i) * 0.08 + wobble) * canvas.width
//         const cy = (orb.y + Math.cos(time * orb.dy * 1000 + i) * 0.06) * canvas.height
//         const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, orb.r)
//         grad.addColorStop(0, orb.color)
//         grad.addColorStop(1, 'transparent')
//         ctx.fillStyle = grad
//         ctx.fillRect(0, 0, canvas.width, canvas.height)
//       })

//       // Subtle grid lines
//       ctx.strokeStyle = 'rgba(255,255,255,0.03)'
//       ctx.lineWidth = 1
//       const gridSize = 80
//       for (let x = 0; x < canvas.width; x += gridSize) {
//         ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke()
//       }
//       for (let y = 0; y < canvas.height; y += gridSize) {
//         ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke()
//       }

//       animId = requestAnimationFrame(draw)
//     }

//     draw()
//     return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize) }
//   }, [])

//   return <canvas ref={canvasRef} className="fixed inset-0 w-full h-full" style={{ zIndex: 0 }} />
// }

// // ── Data ───────────────────────────────────────────────────────────────────
// const features = [
//   {
//     icon: Brain,
//     title: 'AI-Powered Screening',
//     desc: 'LLM scores every resume against the JD — strengths, gaps, and suggested interview questions generated instantly.',
//     color: 'oklch(0.62 0.19 264)',
//   },
//   {
//     icon: Calendar,
//     title: 'Auto Interview Scheduling',
//     desc: 'Calendly integration fires automatically when a candidate passes screening. Zero manual coordination.',
//     color: 'oklch(0.65 0.18 300)',
//   },
//   {
//     icon: FileCheck,
//     title: 'DocuSign Offer Letters',
//     desc: 'HR triggers an offer with one click. DocuSign handles delivery, signing, and tracking end-to-end.',
//     color: 'oklch(0.68 0.18 155)',
//   },
//   {
//     icon: Shield,
//     title: 'Compliance & Audit Trail',
//     desc: 'Every agent action is logged with timestamps. Full audit trail for every application from submission to hire.',
//     color: 'oklch(0.72 0.17 48)',
//   },
//   {
//     icon: BarChart3,
//     title: 'Real-Time Analytics',
//     desc: 'Hiring velocity, pipeline funnel, and agent efficiency metrics update live as applications flow through.',
//     color: 'oklch(0.62 0.19 264)',
//   },
//   {
//     icon: Users,
//     title: 'Candidate AI Chat',
//     desc: 'Candidates get instant, context-aware answers about their application status via a streaming AI assistant.',
//     color: 'oklch(0.65 0.18 300)',
//   },
// ]

// const pipeline = [
//   { step: '01', label: 'Apply',      desc: 'Candidate submits resume',         color: 'oklch(0.62 0.19 264)' },
//   { step: '02', label: 'AI Screen',  desc: 'LLM scores & extracts insights',   color: 'oklch(0.65 0.18 300)' },
//   { step: '03', label: 'Schedule',   desc: 'Calendly invite sent automatically',color: 'oklch(0.68 0.18 155)' },
//   { step: '04', label: 'Offer',      desc: 'HR reviews → DocuSign triggered',  color: 'oklch(0.72 0.17 48)'  },
//   { step: '05', label: 'Hired',      desc: 'Compliance cleared, onboarding',   color: 'oklch(0.78 0.16 85)'  },
// ]

// const stats = [
//   { value: '< 2min', label: 'AI screening time' },
//   { value: '100%',   label: 'Audit coverage' },
//   { value: '5 steps', label: 'Full pipeline' },
//   { value: '0',       label: 'Manual screening' },
// ]

// // ── Component ──────────────────────────────────────────────────────────────
// export default function LandingPage() {
//   const router = useRouter()
//   const [mounted, setMounted] = useState(false)

//   useEffect(() => {
//     setMounted(true)
//     // Redirect logged-in users
//     const token = localStorage.getItem('access_token')
//     const role  = localStorage.getItem('role')
//     if (token && role) {
//       // router.replace(role === 'candidate' ? '/dashboard/candidate' : '/dashboard/hr')
//       if (role === 'candidate') router.replace('/dashboard/candidate')
//       else if (role === 'admin') router.replace('/dashboard/admin')
//       else router.replace('/dashboard/hr')
//     }
//   }, [router])

//   if (!mounted) return null

//   return (
//     <div className="relative min-h-screen overflow-x-hidden" style={{ fontFamily: 'DM Sans, sans-serif' }}>
//       <AnimatedBackground />

//       {/* ── NAV ─────────────────────────────────────────────────────────── */}
//       <nav
//         className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-12 h-16"
//         style={{ background: 'rgba(15, 10, 50, 0.6)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}
//       >
//         <div className="flex items-center gap-2.5">
//           <div
//             className="w-8 h-8 rounded-lg flex items-center justify-center"
//             style={{ background: 'linear-gradient(135deg, oklch(0.55 0.22 264), oklch(0.62 0.19 290))', boxShadow: '0 0 16px oklch(0.62 0.19 264 / 0.4)' }}
//           >
//             <Zap className="w-4 h-4 text-white" />
//           </div>
//           <span className="text-white font-semibold text-sm">Agentic HR</span>
//         </div>

//         <div className="flex items-center gap-3">
//           <Link
//             href="/login"
//             className="px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-150"
//             style={{ color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.12)' }}
//             onMouseEnter={e => { (e.target as HTMLElement).style.background = 'rgba(255,255,255,0.06)' }}
//             onMouseLeave={e => { (e.target as HTMLElement).style.background = 'transparent' }}
//           >
//             Log in
//           </Link>
//           <Link
//             href="/signup"
//             className="px-4 py-1.5 rounded-lg text-sm font-semibold text-white transition-all duration-150"
//             style={{
//               background: 'linear-gradient(135deg, oklch(0.55 0.22 264), oklch(0.62 0.19 290))',
//               boxShadow: '0 4px 16px oklch(0.62 0.19 264 / 0.35)',
//             }}
//           >
//             Get started
//           </Link>
//         </div>
//       </nav>

//       {/* ── HERO ────────────────────────────────────────────────────────── */}
//       <section
//         className="relative z-10 flex flex-col items-center justify-center text-center px-6 pt-40 pb-28"
//         style={{ animation: 'fade-in 0.6s cubic-bezier(0.16,1,0.3,1) both' }}
//       >
//         {/* Badge */}
//         <div
//           className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium mb-8"
//           style={{
//             background: 'rgba(99, 72, 255, 0.15)',
//             border: '1px solid rgba(99, 72, 255, 0.35)',
//             color: 'oklch(0.78 0.14 264)',
//           }}
//         >
//           <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
//           AI-Powered Hiring Pipeline
//         </div>

//         {/* Headline */}
//         <h1
//           className="text-5xl md:text-7xl font-bold text-white leading-none tracking-tight mb-6 max-w-4xl"
//           style={{ letterSpacing: '-0.03em' }}
//         >
//           Hire faster with{' '}
//           <span
//             style={{
//               background: 'linear-gradient(135deg, oklch(0.78 0.14 264) 0%, oklch(0.72 0.18 290) 50%, oklch(0.68 0.18 155) 100%)',
//               WebkitBackgroundClip: 'text',
//               WebkitTextFillColor: 'transparent',
//               backgroundClip: 'text',
//             }}
//           >
//             agentic AI
//           </span>
//         </h1>

//         <p className="text-lg text-white/55 max-w-xl mb-10 leading-relaxed">
//           From application to offer letter — fully automated. AI screens candidates, schedules interviews,
//           and dispatches DocuSign offers. Your team just reviews and approves.
//         </p>

//         {/* CTAs */}
//         <div className="flex flex-col sm:flex-row items-center gap-3">
//           <Link
//             href="/signup"
//             className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white transition-all duration-200"
//             style={{
//               background: 'linear-gradient(135deg, oklch(0.55 0.22 264), oklch(0.62 0.19 290))',
//               boxShadow: '0 8px 32px oklch(0.62 0.19 264 / 0.4)',
//             }}
//           >
//             Start for free <ArrowRight className="w-4 h-4" />
//           </Link>
//           <Link
//             href="/login"
//             className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium transition-all duration-150"
//             style={{
//               color: 'rgba(255,255,255,0.65)',
//               border: '1px solid rgba(255,255,255,0.12)',
//               background: 'rgba(255,255,255,0.04)',
//             }}
//           >
//             Sign in <ChevronRight className="w-4 h-4" />
//           </Link>
//         </div>
//       </section>

//       {/* ── STATS ───────────────────────────────────────────────────────── */}
//       <section className="relative z-10 px-6 md:px-12 pb-20">
//         <div
//           className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-px rounded-2xl overflow-hidden"
//           style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}
//         >
//           {stats.map((stat, i) => (
//             <div
//               key={i}
//               className="flex flex-col items-center justify-center py-10 px-4 text-center"
//               style={{ background: 'rgba(15,10,50,0.5)', backdropFilter: 'blur(12px)' }}
//             >
//               <p
//                 className="text-4xl font-bold mb-2"
//                 style={{
//                   background: 'linear-gradient(135deg, white 0%, rgba(180,160,255,0.9) 100%)',
//                   WebkitBackgroundClip: 'text',
//                   WebkitTextFillColor: 'transparent',
//                   backgroundClip: 'text',
//                 }}
//               >
//                 {stat.value}
//               </p>
//               <p className="text-sm text-white/40 font-medium uppercase tracking-wider">{stat.label}</p>
//             </div>
//           ))}
//         </div>
//       </section>

//       {/* ── PIPELINE ────────────────────────────────────────────────────── */}
//       <section className="relative z-10 px-6 md:px-12 py-20">
//         <div className="max-w-5xl mx-auto">
//           <div className="text-center mb-14">
//             <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'oklch(0.72 0.14 264)' }}>
//               The Pipeline
//             </p>
//             <h2 className="text-3xl md:text-4xl font-bold text-white" style={{ letterSpacing: '-0.02em' }}>
//               From apply to hired — fully automated
//             </h2>
//           </div>

//           <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
//             {pipeline.map((item, i) => (
//               <div key={i} className="flex md:flex-col items-center md:items-start gap-4 md:gap-3 flex-1">
//                 <div className="flex md:flex-col items-center md:items-start gap-3 flex-1">
//                   <div
//                     className="w-12 h-12 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0"
//                     style={{
//                       background: `${item.color}20`,
//                       border: `1px solid ${item.color}40`,
//                       color: item.color,
//                     }}
//                   >
//                     {item.step}
//                   </div>
//                   <div>
//                     <p className="text-base font-semibold text-white">{item.label}</p>
//                     <p className="text-sm text-white/40 mt-1 leading-relaxed">{item.desc}</p>
//                   </div>
//                 </div>
//                 {i < pipeline.length - 1 && (
//                   <div className="hidden md:flex items-center flex-shrink-0 mt-6">
//                     <div className="w-full h-px" style={{ background: 'rgba(255,255,255,0.1)', minWidth: '16px' }} />
//                     <ChevronRight className="w-3 h-3 text-white/20 -ml-1.5 flex-shrink-0" />
//                   </div>
//                 )}
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* ── FEATURES ────────────────────────────────────────────────────── */}
//       <section className="relative z-10 px-6 md:px-12 py-20">
//         <div className="max-w-5xl mx-auto">
//           <div className="text-center mb-14">
//             <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'oklch(0.68 0.18 155)' }}>
//               Features
//             </p>
//             <h2 className="text-3xl md:text-4xl font-bold text-white" style={{ letterSpacing: '-0.02em' }}>
//               Everything your team needs
//             </h2>
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
//             {features.map((feat, i) => {
//               const Icon = feat.icon
//               return (
//                 <div
//                   key={i}
//                   className="rounded-2xl p-7 transition-all duration-200 group"
//                   style={{
//                     background: 'rgba(255,255,255,0.03)',
//                     border: '1px solid rgba(255,255,255,0.07)',
//                     backdropFilter: 'blur(12px)',
//                   }}
//                   onMouseEnter={e => {
//                     const el = e.currentTarget
//                     el.style.background = 'rgba(255,255,255,0.06)'
//                     el.style.borderColor = `${feat.color}40`
//                     el.style.transform = 'translateY(-3px)'
//                   }}
//                   onMouseLeave={e => {
//                     const el = e.currentTarget
//                     el.style.background = 'rgba(255,255,255,0.03)'
//                     el.style.borderColor = 'rgba(255,255,255,0.07)'
//                     el.style.transform = 'translateY(0)'
//                   }}
//                 >
//                   <div
//                     className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
//                     style={{ background: `${feat.color}18`, border: `1px solid ${feat.color}30` }}
//                   >
//                     <Icon className="w-6 h-6" style={{ color: feat.color }} />
//                   </div>
//                   <h3 className="text-base font-semibold text-white mb-3">{feat.title}</h3>
//                   <p className="text-sm text-white/50 leading-relaxed">{feat.desc}</p>
//                 </div>
//               )
//             })}
//           </div>
//         </div>
//       </section>

//       {/* ── ROLES ───────────────────────────────────────────────────────── */}
//       <section className="relative z-10 px-6 md:px-12 py-20">
//         <div className="max-w-4xl mx-auto">
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             {/* HR Card */}
//             <div
//               className="rounded-2xl p-8 flex flex-col"
//               style={{
//                 background: 'linear-gradient(145deg, rgba(60, 40, 160, 0.25), rgba(30, 20, 80, 0.3))',
//                 border: '1px solid rgba(100, 80, 220, 0.25)',
//               }}
//             >
//               <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-6"
//                 style={{ background: 'rgba(99, 72, 255, 0.2)', border: '1px solid rgba(99, 72, 255, 0.3)' }}>
//                 <BarChart3 className="w-6 h-6 text-indigo-300" />
//               </div>
//               <h3 className="text-xl font-bold text-white mb-3">For HR Teams</h3>
//               <p className="text-sm text-white/50 mb-7 leading-relaxed flex-1">
//                 Manage your entire pipeline from one dashboard. Review AI-generated screening reports,
//                 update candidate statuses, and trigger offer letters with a single click.
//               </p>
//               {['AI screening reports', 'One-click offer letters', 'Pipeline analytics', 'Full audit trail'].map((item, i) => (
//                 <div key={i} className="flex items-center gap-2.5 mb-3">
//                   <CheckCircle className="w-4 h-4 text-indigo-400 flex-shrink-0" />
//                   <span className="text-sm text-white/60">{item}</span>
//                 </div>
//               ))}
//               <Link
//                 href="/signup"
//                 className="mt-6 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold text-white transition-all duration-150"
//                 style={{ background: 'rgba(99, 72, 255, 0.3)', border: '1px solid rgba(99, 72, 255, 0.4)' }}
//               >
//                 Join as HR Manager <ArrowRight className="w-4 h-4" />
//               </Link>
//             </div>

//             {/* Candidate Card */}
//             <div
//               className="rounded-2xl p-8 flex flex-col"
//               style={{
//                 background: 'linear-gradient(145deg, rgba(20, 100, 60, 0.2), rgba(10, 40, 25, 0.3))',
//                 border: '1px solid rgba(40, 160, 100, 0.2)',
//               }}
//             >
//               <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-6"
//                 style={{ background: 'rgba(30, 158, 117, 0.2)', border: '1px solid rgba(30, 158, 117, 0.3)' }}>
//                 <Users className="w-6 h-6 text-emerald-300" />
//               </div>
//               <h3 className="text-xl font-bold text-white mb-3">For Candidates</h3>
//               <p className="text-sm text-white/50 mb-7 leading-relaxed flex-1">
//                 Apply in minutes. Upload your resume as PDF or paste it directly.
//                 Track your application in real-time and chat with our AI assistant for instant answers.
//               </p>
//               {['Upload PDF/DOCX resume', 'Real-time status tracking', 'AI chat assistant', 'Interview scheduling'].map((item, i) => (
//                 <div key={i} className="flex items-center gap-2.5 mb-3">
//                   <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
//                   <span className="text-sm text-white/60">{item}</span>
//                 </div>
//               ))}
//               <Link
//                 href="/signup"
//                 className="mt-6 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold text-white transition-all duration-150"
//                 style={{ background: 'rgba(30, 158, 117, 0.25)', border: '1px solid rgba(30, 158, 117, 0.35)' }}
//               >
//                 Apply for jobs <ArrowRight className="w-4 h-4" />
//               </Link>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* ── CTA ─────────────────────────────────────────────────────────── */}
//       <section className="relative z-10 px-6 md:px-12 py-24">
//         <div
//           className="max-w-3xl mx-auto rounded-3xl p-12 text-center"
//           style={{
//             background: 'linear-gradient(145deg, rgba(60,40,160,0.3), rgba(20,80,50,0.2))',
//             border: '1px solid rgba(255,255,255,0.10)',
//             backdropFilter: 'blur(20px)',
//           }}
//         >
//           <div
//             className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-6"
//             style={{
//               background: 'linear-gradient(135deg, oklch(0.55 0.22 264), oklch(0.62 0.19 290))',
//               boxShadow: '0 0 32px oklch(0.62 0.19 264 / 0.4)',
//             }}
//           >
//             <Zap className="w-7 h-7 text-white" />
//           </div>
//           <h2 className="text-3xl md:text-4xl font-bold text-white mb-4" style={{ letterSpacing: '-0.02em' }}>
//             Ready to transform your hiring?
//           </h2>
//           <p className="text-white/50 mb-8 max-w-md mx-auto leading-relaxed">
//             Set up takes minutes. Your first AI-screened candidate arrives the moment someone applies.
//           </p>
//           <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
//             <Link
//               href="/signup"
//               className="flex items-center gap-2 px-7 py-3 rounded-xl text-sm font-semibold text-white"
//               style={{
//                 background: 'linear-gradient(135deg, oklch(0.55 0.22 264), oklch(0.62 0.19 290))',
//                 boxShadow: '0 8px 32px oklch(0.62 0.19 264 / 0.4)',
//               }}
//             >
//               Get started free <ArrowRight className="w-4 h-4" />
//             </Link>
//             <Link
//               href="/login"
//               className="px-7 py-3 rounded-xl text-sm font-medium"
//               style={{ color: 'rgba(255,255,255,0.55)', border: '1px solid rgba(255,255,255,0.1)' }}
//             >
//               Already have an account
//             </Link>
//           </div>
//         </div>
//       </section>

//       {/* ── FOOTER ──────────────────────────────────────────────────────── */}
//       <footer
//         className="relative z-10 flex items-center justify-between px-6 md:px-12 py-6"
//         style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
//       >
//         <div className="flex items-center gap-2">
//           <div
//             className="w-6 h-6 rounded-md flex items-center justify-center"
//             style={{ background: 'linear-gradient(135deg, oklch(0.55 0.22 264), oklch(0.62 0.19 290))' }}
//           >
//             <Zap className="w-3 h-3 text-white" />
//           </div>
//           <span className="text-xs text-white/30 font-medium">Agentic HR System</span>
//         </div>
//         <div className="flex items-center gap-5">
//           <Link href="/login"  className="text-xs text-white/30 hover:text-white/60 transition-colors">Login</Link>
//           <Link href="/signup" className="text-xs text-white/30 hover:text-white/60 transition-colors">Sign up</Link>
//         </div>
//         <p className="text-xs text-white/20">© {new Date().getFullYear()} Agentic HR</p>
//       </footer>
//     </div>
//   )
// }















'use client'

// app/page.tsx

import { useEffect, useRef, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Zap, Brain, Calendar, FileCheck, Shield, ArrowRight,
  BarChart3, Users, CheckCircle, ChevronRight,
} from 'lucide-react'

// ── Scroll-reactive animated background ──────────────────────────────────
function AnimatedBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const scrollRef = useRef(0)
  const targetScrollRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId: number
    let time = 0

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const handleScroll = () => {
      targetScrollRef.current = window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })

    const orbs = [
      { x: 0.72, y: 0.18, r: 500, color: [80, 60, 200]  as [number,number,number], dx: 0.00004,  dy: 0.000025  },
      { x: 0.15, y: 0.72, r: 420, color: [60, 30, 180]  as [number,number,number], dx: -0.00003, dy: 0.00002   },
      { x: 0.50, y: 0.40, r: 350, color: [100, 50, 220] as [number,number,number], dx: 0.000025, dy: -0.00003  },
      { x: 0.85, y: 0.80, r: 300, color: [120, 80, 240] as [number,number,number], dx: -0.000025, dy: -0.000015 },
      { x: 0.30, y: 0.55, r: 280, color: [50, 20, 160]  as [number,number,number], dx: 0.00003,  dy: 0.000022  },
    ]

    const draw = () => {
      time++
      scrollRef.current += (targetScrollRef.current - scrollRef.current) * 0.05
      const s = scrollRef.current

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Base gradient shifts as you scroll — indigo top → forest green
      const r1 = Math.round(33 + s * 10), g1 = Math.round(20 + s * 30), b1 = Math.round(105 - s * 40)
      const r2 = Math.round(1 + s * 15),  g2 = Math.round(15 + s * 50), b2 = Math.round(13 + s * 5)
      const base = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
      base.addColorStop(0, `rgb(${r1},${g1},${b1})`)
      base.addColorStop(1, `rgb(${r2},${g2},${b2})`)
      ctx.fillStyle = base
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      orbs.forEach((orb, i) => {
        const wobble = Math.sin(time * 0.008 + i * 1.3) * 0.04
        const scrollShift = s * (i % 2 === 0 ? 0.3 : -0.2)
        const cx = (orb.x + Math.sin(time * orb.dx * 1000 + i) * 0.08 + wobble) * canvas.width
        const cy = (orb.y + Math.cos(time * orb.dy * 1000 + i) * 0.06 + scrollShift) * canvas.height
        const alpha = 0.08 + Math.sin(time * 0.012 + i) * 0.04 + s * 0.06
        const radius = orb.r + Math.sin(time * 0.006 + i * 2) * 60 + s * 80
        const [r, g, b] = orb.color

        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius)
        grad.addColorStop(0, `rgba(${r},${g},${b},${alpha})`)
        grad.addColorStop(0.5, `rgba(${r},${g},${b},${alpha * 0.4})`)
        grad.addColorStop(1, 'transparent')
        ctx.fillStyle = grad
        ctx.fillRect(0, 0, canvas.width, canvas.height)
      })

      // Grid density increases with scroll
      const gridOpacity = 0.025 + s * 0.035
      const gridSize = Math.max(40, 80 - s * 20)
      ctx.strokeStyle = `rgba(255,255,255,${gridOpacity})`
      ctx.lineWidth = 1
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke()
      }
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke()
      }

      // Horizon glow emerges at mid-scroll
      if (s > 0.15) {
        const horizonY = canvas.height * (0.5 + s * 0.2)
        const horizGrad = ctx.createLinearGradient(0, horizonY - 80, 0, horizonY + 80)
        horizGrad.addColorStop(0, 'transparent')
        horizGrad.addColorStop(0.5, `rgba(80,200,120,${s * 0.08})`)
        horizGrad.addColorStop(1, 'transparent')
        ctx.fillStyle = horizGrad
        ctx.fillRect(0, horizonY - 80, canvas.width, 160)
      }

      animId = requestAnimationFrame(draw)
    }

    draw()
    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  return <canvas ref={canvasRef} className="fixed inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }} />
}

// ── Mouse-parallax 3D tilt hook ───────────────────────────────────────────
function useParallax() {
  const ref = useRef<HTMLDivElement>(null)
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = (e.clientX - rect.left - rect.width / 2) / rect.width
    const y = (e.clientY - rect.top - rect.height / 2) / rect.height
    el.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateZ(8px)`
  }, [])
  const handleMouseLeave = useCallback(() => {
    const el = ref.current
    if (el) el.style.transform = 'perspective(800px) rotateY(0deg) rotateX(0deg) translateZ(0px)'
  }, [])
  return { ref, handleMouseMove, handleMouseLeave }
}

// ── Data ──────────────────────────────────────────────────────────────────
const features = [
  { icon: Brain,     title: 'AI-Powered Screening',     desc: 'LLM scores every resume against the JD — strengths, gaps, and interview questions generated instantly.',     color: 'oklch(0.62 0.19 264)' },
  { icon: Calendar,  title: 'Auto Interview Scheduling', desc: 'Cal.com integration fires automatically when a candidate passes screening. Zero manual coordination.',       color: 'oklch(0.65 0.18 300)' },
  { icon: FileCheck, title: 'DocuSign Offer Letters',    desc: 'HR triggers an offer with one click. DocuSign handles delivery, signing, and tracking end-to-end.',         color: 'oklch(0.68 0.18 155)' },
  { icon: Shield,    title: 'Compliance & Audit Trail',  desc: 'Every agent action is logged with timestamps. Full audit trail for every application from submission to hire.', color: 'oklch(0.72 0.17 48)' },
  { icon: BarChart3, title: 'Real-Time Analytics',       desc: 'Hiring velocity, pipeline funnel, and agent efficiency metrics update live as applications flow through.',   color: 'oklch(0.62 0.19 264)' },
  { icon: Users,     title: 'Candidate AI Chat',         desc: 'Candidates get instant, context-aware answers about their application via a streaming AI assistant.',        color: 'oklch(0.65 0.18 300)' },
]

const pipeline = [
  { step: '01', label: 'Apply',      desc: 'Candidate submits resume',         color: 'oklch(0.62 0.19 264)', glow: '99,72,255'   },
  { step: '02', label: 'AI Screen',  desc: 'LLM scores & extracts insights',   color: 'oklch(0.65 0.18 300)', glow: '120,60,255'  },
  { step: '03', label: 'Schedule',   desc: 'Cal.com slot auto-generated',       color: 'oklch(0.68 0.18 155)', glow: '30,158,117'  },
  { step: '04', label: 'Offer',      desc: 'HR reviews → DocuSign triggered',  color: 'oklch(0.72 0.17 48)',  glow: '200,140,40'  },
  { step: '05', label: 'Hired',      desc: 'Compliance cleared, onboarding',   color: 'oklch(0.78 0.16 85)',  glow: '120,200,80'  },
]

const stats = [
  { value: '< 2min',  label: 'AI screening time' },
  { value: '100%',    label: 'Audit coverage'     },
  { value: '5 steps', label: 'Full pipeline'      },
  { value: '0',       label: 'Manual screening'   },
]

// ── Feature card with 3D tilt ─────────────────────────────────────────────
function FeatureCard({ feat, i }: { feat: typeof features[0]; i: number }) {
  const { ref, handleMouseMove, handleMouseLeave } = useParallax()
  const Icon = feat.icon
  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="rounded-2xl p-7 cursor-default"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.07)',
        backdropFilter: 'blur(12px)',
        transition: 'transform 0.15s ease, background 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = 'rgba(255,255,255,0.06)'
        e.currentTarget.style.borderColor = `${feat.color}50`
        e.currentTarget.style.boxShadow = `0 20px 60px -20px ${feat.color}30`
      }}
      onMouseOut={e => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          e.currentTarget.style.background = 'rgba(255,255,255,0.03)'
          e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'
          e.currentTarget.style.boxShadow = 'none'
        }
      }}
    >
      <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
        style={{ background: `${feat.color}18`, border: `1px solid ${feat.color}30` }}>
        <Icon className="w-6 h-6" style={{ color: feat.color }} />
      </div>
      <h3 className="text-base font-semibold text-white mb-3">{feat.title}</h3>
      <p className="text-sm text-white/50 leading-relaxed">{feat.desc}</p>
    </div>
  )
}

// ── Pipeline step with glow + pulse ──────────────────────────────────────
function PipelineStep({ item, i, isLast }: { item: typeof pipeline[0]; i: number; isLast: boolean }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div className="flex md:flex-col items-start gap-0 flex-1 relative">
      {/* Connector line */}
      {!isLast && (
        <div
          className="hidden md:block absolute top-6 left-12 right-0 h-px transition-opacity duration-300"
          style={{
            background: `linear-gradient(90deg, rgba(${item.glow},${hovered ? 0.8 : 0.4}), rgba(${pipeline[i + 1]?.glow ?? item.glow},0.15))`,
          }}
        />
      )}

      <div
        className="flex md:flex-col items-start gap-4 relative z-10 w-full"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Glowing badge */}
        <div
          className="relative flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-sm font-bold"
          style={{
            background: hovered ? `rgba(${item.glow},0.28)` : `rgba(${item.glow},0.12)`,
            border: `1px solid rgba(${item.glow},${hovered ? 0.8 : 0.35})`,
            color: item.color,
            boxShadow: hovered ? `0 0 28px rgba(${item.glow},0.45), 0 0 8px rgba(${item.glow},0.2)` : 'none',
            transform: hovered ? 'scale(1.1)' : 'scale(1)',
            transition: 'all 0.25s ease',
          }}
        >
          {item.step}
          {hovered && (
            <span
              className="absolute inset-0 rounded-xl animate-ping"
              style={{ background: `rgba(${item.glow},0.15)`, animationDuration: '1.2s' }}
            />
          )}
        </div>

        <div className="mt-1 md:mt-3">
          <p
            className="text-base font-semibold transition-colors duration-200"
            style={{ color: hovered ? item.color : 'white' }}
          >
            {item.label}
          </p>
          <p
            className="text-sm mt-1 leading-relaxed transition-colors duration-200"
            style={{ color: hovered ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.35)' }}
          >
            {item.desc}
          </p>
        </div>
      </div>
    </div>
  )
}

// ── Main ──────────────────────────────────────────────────────────────────
export default function LandingPage() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [scrollY, setScrollY] = useState(0)

  useEffect(() => {
    setMounted(true)
    const token = localStorage.getItem('access_token')
    const role  = localStorage.getItem('role')
    if (token && role) {
      if (role === 'candidate') router.replace('/dashboard/candidate')
      else if (role === 'admin') router.replace('/dashboard/admin')
      else router.replace('/dashboard/hr')
    }

    const handleScroll = () => setScrollY(window.scrollY)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [router])

  if (!mounted) return null

  const heroOpacity  = Math.max(0, 1 - scrollY / 400)
  const heroTranslate = scrollY * 0.25

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ fontFamily: 'DM Sans, sans-serif' }}>
      <AnimatedBackground />

      {/* Subtle noise overlay */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          zIndex: 1, opacity: 0.025,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize: '128px',
        }}
      />

      {/* ── NAV ── */}
      <nav
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-12 h-16"
        style={{
          background: `rgba(15,10,50,${Math.min(0.85, 0.3 + scrollY / 300)})`,
          backdropFilter: 'blur(20px)',
          borderBottom: `1px solid rgba(255,255,255,${Math.min(0.1, 0.02 + scrollY / 2000)})`,
          transition: 'background 0.3s ease',
        }}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, oklch(0.55 0.22 264), oklch(0.62 0.19 290))', boxShadow: '0 0 16px oklch(0.62 0.19 264 / 0.4)' }}>
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="text-white font-semibold text-sm">Agentic HR</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login"
            className="px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 hover:bg-white/8"
            style={{ color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.12)' }}>
            Log in
          </Link>
          <Link href="/signup"
            className="px-4 py-1.5 rounded-lg text-sm font-semibold text-white transition-all duration-200 hover:scale-105"
            style={{ background: 'linear-gradient(135deg, oklch(0.55 0.22 264), oklch(0.62 0.19 290))', boxShadow: '0 4px 16px oklch(0.62 0.19 264 / 0.35)' }}>
            Get started
          </Link>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section
        className="relative z-10 flex flex-col items-center justify-center text-center px-6 pt-40 pb-28"
        style={{ opacity: heroOpacity, transform: `translateY(${heroTranslate}px)` }}
      >
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium mb-8"
          style={{ background: 'rgba(99,72,255,0.15)', border: '1px solid rgba(99,72,255,0.35)', color: 'oklch(0.78 0.14 264)' }}>
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
          AI-Powered Hiring Pipeline
        </div>

        <h1 className="text-5xl md:text-7xl font-bold text-white leading-none tracking-tight mb-6 max-w-4xl"
          style={{ letterSpacing: '-0.03em' }}>
          Hire faster with{' '}
          <span style={{
            background: 'linear-gradient(135deg, oklch(0.78 0.14 264) 0%, oklch(0.72 0.18 290) 50%, oklch(0.68 0.18 155) 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          }}>
            agentic AI
          </span>
        </h1>

        <p className="text-lg text-white/55 max-w-xl mb-10 leading-relaxed">
          From application to offer letter — fully automated. AI screens candidates, schedules interviews,
          and dispatches DocuSign offers. Your team just reviews and approves.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <Link href="/signup"
            className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white transition-all duration-200 hover:scale-105 hover:shadow-2xl"
            style={{ background: 'linear-gradient(135deg, oklch(0.55 0.22 264), oklch(0.62 0.19 290))', boxShadow: '0 8px 32px oklch(0.62 0.19 264 / 0.4)' }}>
            Start for free <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/login"
            className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium transition-all duration-200 hover:bg-white/8"
            style={{ color: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.04)' }}>
            Sign in <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Scroll indicator */}
        <div className="mt-16 flex flex-col items-center gap-2" style={{ opacity: Math.max(0, 1 - scrollY / 150) }}>
          <div className="w-px h-12 bg-gradient-to-b from-transparent via-white/40 to-transparent" />
          <p className="text-[10px] text-white/30 tracking-widest uppercase">Scroll</p>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="relative z-10 px-6 md:px-12 pb-20">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-px rounded-2xl overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}>
          {stats.map((stat, i) => (
            <div key={i}
              className="flex flex-col items-center justify-center py-10 px-4 text-center group cursor-default transition-all duration-300"
              style={{ background: 'rgba(15,10,50,0.5)', backdropFilter: 'blur(12px)' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(99,72,255,0.08)' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(15,10,50,0.5)' }}>
              <p className="text-4xl font-bold mb-2 transition-transform duration-200 group-hover:scale-110"
                style={{
                  background: 'linear-gradient(135deg, white 0%, rgba(180,160,255,0.9) 100%)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                }}>
                {stat.value}
              </p>
              <p className="text-sm text-white/40 font-medium uppercase tracking-wider">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── PIPELINE ── */}
      <section className="relative z-10 px-6 md:px-12 py-24">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'oklch(0.72 0.14 264)' }}>
              The Pipeline
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-white" style={{ letterSpacing: '-0.02em' }}>
              From apply to hired — fully automated
            </h2>
            <p className="text-white/35 mt-3 text-sm">Hover each step</p>
          </div>

          <div
            className="rounded-3xl p-8 md:p-10"
            style={{
              background: 'rgba(255,255,255,0.025)',
              border: '1px solid rgba(255,255,255,0.08)',
              backdropFilter: 'blur(20px)',
            }}
          >
            <div className="flex flex-col md:flex-row items-start gap-8 md:gap-4">
              {pipeline.map((item, i) => (
                <PipelineStep key={i} item={item} i={i} isLast={i === pipeline.length - 1} />
              ))}
            </div>

            <div className="mt-8 pt-6 flex flex-wrap gap-4 justify-center"
              style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              {[
                { label: 'Fully automated', color: 'oklch(0.68 0.18 155)' },
                { label: 'AI-powered',      color: 'oklch(0.62 0.19 264)' },
                { label: 'HR reviewed',     color: 'oklch(0.72 0.17 48)'  },
              ].map((tag, i) => (
                <div key={i} className="flex items-center gap-1.5 text-xs text-white/40">
                  <span className="w-2 h-2 rounded-full" style={{ background: tag.color }} />
                  {tag.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="relative z-10 px-6 md:px-12 py-20">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'oklch(0.68 0.18 155)' }}>
              Features
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-white" style={{ letterSpacing: '-0.02em' }}>
              Everything your team needs
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feat, i) => <FeatureCard key={i} feat={feat} i={i} />)}
          </div>
        </div>
      </section>

      {/* ── ROLES ── */}
      <section className="relative z-10 px-6 md:px-12 py-20">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              icon: BarChart3, title: 'For HR Teams',
              desc: 'Manage your entire pipeline from one dashboard. Review AI-generated screening reports, update candidate statuses, and trigger offer letters with a single click.',
              items: ['AI screening reports', 'One-click offer letters', 'Pipeline analytics', 'Full audit trail'],
              bg: 'linear-gradient(145deg, rgba(60,40,160,0.25), rgba(30,20,80,0.3))',
              border: 'rgba(100,80,220,0.25)', iconBg: 'rgba(99,72,255,0.2)', iconBorder: 'rgba(99,72,255,0.3)',
              iconColor: 'text-indigo-300', checkColor: 'text-indigo-400',
              btnBg: 'rgba(99,72,255,0.3)', btnBorder: 'rgba(99,72,255,0.4)',
              glow: '99,72,255', label: 'Join as HR Manager',
            },
            {
              icon: Users, title: 'For Candidates',
              desc: 'Apply in minutes. Upload your resume as PDF or paste it directly. Track your application in real-time and chat with our AI assistant for instant answers.',
              items: ['Upload PDF/DOCX resume', 'Real-time status tracking', 'AI chat assistant', 'Interview scheduling'],
              bg: 'linear-gradient(145deg, rgba(20,100,60,0.2), rgba(10,40,25,0.3))',
              border: 'rgba(40,160,100,0.2)', iconBg: 'rgba(30,158,117,0.2)', iconBorder: 'rgba(30,158,117,0.3)',
              iconColor: 'text-emerald-300', checkColor: 'text-emerald-400',
              btnBg: 'rgba(30,158,117,0.25)', btnBorder: 'rgba(30,158,117,0.35)',
              glow: '30,158,117', label: 'Apply for jobs',
            },
          ].map((card, i) => {
            const Icon = card.icon
            return (
              <div key={i}
                className="rounded-2xl p-8 flex flex-col group transition-all duration-300"
                style={{ background: card.bg, border: `1px solid ${card.border}` }}
                onMouseEnter={e => { e.currentTarget.style.boxShadow = `0 24px 60px -20px rgba(${card.glow},0.2)` }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none' }}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-6 transition-transform duration-200 group-hover:scale-110"
                  style={{ background: card.iconBg, border: `1px solid ${card.iconBorder}` }}>
                  <Icon className={`w-6 h-6 ${card.iconColor}`} />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{card.title}</h3>
                <p className="text-sm text-white/50 mb-7 leading-relaxed flex-1">{card.desc}</p>
                {card.items.map((item, j) => (
                  <div key={j} className="flex items-center gap-2.5 mb-3">
                    <CheckCircle className={`w-4 h-4 ${card.checkColor} flex-shrink-0`} />
                    <span className="text-sm text-white/60">{item}</span>
                  </div>
                ))}
                <Link href="/signup"
                  className="mt-6 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold text-white transition-all duration-200 hover:scale-[1.02]"
                  style={{ background: card.btnBg, border: `1px solid ${card.btnBorder}` }}>
                  {card.label} <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )
          })}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="relative z-10 px-6 md:px-12 py-24">
        <div className="max-w-3xl mx-auto rounded-3xl p-12 text-center relative overflow-hidden"
          style={{ background: 'linear-gradient(145deg, rgba(60,40,160,0.3), rgba(20,80,50,0.2))', border: '1px solid rgba(255,255,255,0.10)', backdropFilter: 'blur(20px)' }}>
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(99,72,255,0.15), transparent 70%)' }} />
          <div className="relative z-10">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-6"
              style={{ background: 'linear-gradient(135deg, oklch(0.55 0.22 264), oklch(0.62 0.19 290))', boxShadow: '0 0 32px oklch(0.62 0.19 264 / 0.4)' }}>
              <Zap className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4" style={{ letterSpacing: '-0.02em' }}>
              Ready to transform your hiring?
            </h2>
            <p className="text-white/50 mb-8 max-w-md mx-auto leading-relaxed">
              Set up takes minutes. Your first AI-screened candidate arrives the moment someone applies.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/signup"
                className="flex items-center gap-2 px-7 py-3 rounded-xl text-sm font-semibold text-white transition-all duration-200 hover:scale-105"
                style={{ background: 'linear-gradient(135deg, oklch(0.55 0.22 264), oklch(0.62 0.19 290))', boxShadow: '0 8px 32px oklch(0.62 0.19 264 / 0.4)' }}>
                Get started free <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/login"
                className="px-7 py-3 rounded-xl text-sm font-medium transition-all duration-200 hover:bg-white/8"
                style={{ color: 'rgba(255,255,255,0.55)', border: '1px solid rgba(255,255,255,0.1)' }}>
                Already have an account
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="relative z-10 flex items-center justify-between px-6 md:px-12 py-6"
        style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, oklch(0.55 0.22 264), oklch(0.62 0.19 290))' }}>
            <Zap className="w-3 h-3 text-white" />
          </div>
          <span className="text-xs text-white/30 font-medium">Agentic HR System</span>
        </div>
        <div className="flex items-center gap-5">
          <Link href="/login"  className="text-xs text-white/30 hover:text-white/60 transition-colors">Login</Link>
          <Link href="/signup" className="text-xs text-white/30 hover:text-white/60 transition-colors">Sign up</Link>
        </div>
        <p className="text-xs text-white/20">© {new Date().getFullYear()} Agentic HR</p>
      </footer>
    </div>
  )
}