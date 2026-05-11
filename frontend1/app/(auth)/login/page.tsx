// 'use client'

// import { useState } from 'react'
// import { useRouter } from 'next/navigation'
// import { useForm } from 'react-hook-form'
// import { zodResolver } from '@hookform/resolvers/zod'
// import { z } from 'zod'
// import { Button } from '@/components/ui/button'
// import { Input } from '@/components/ui/input'
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
// import { FieldGroup, FieldLabel } from '@/components/ui/field'
// import { useAuth } from '@/hooks/useAuth'
// import { ApiError } from '@/lib/api'
// import { toast } from 'sonner'
// import Link from 'next/link'

// const loginSchema = z.object({
//   email: z.string().email('Invalid email address'),
//   password: z.string().min(1, 'Password is required'),
// })

// type LoginFormData = z.infer<typeof loginSchema>

// export default function LoginPage() {
//   const router = useRouter()
//   const { login } = useAuth()
//   const [isLoading, setIsLoading] = useState(false)

//   const {
//     register,
//     handleSubmit,
//     formState: { errors },
//   } = useForm<LoginFormData>({
//     resolver: zodResolver(loginSchema),
//   })

//   const onSubmit = async (data: LoginFormData) => {
//     setIsLoading(true)
//     try {
//       await login(data.email, data.password)
//       toast.success('Login successful')
//       // Determine redirect based on role
//       const role = localStorage.getItem('role')
//       if (role === 'candidate') {
//         router.push('/dashboard/candidate')
//       } else {
//         router.push('/dashboard/hr')
//       }
//     } catch (error) {
//       if (error instanceof ApiError) {
//         toast.error(error.message)
//       } else {
//         toast.error('Login failed')
//       }
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-background p-4">
//       <Card className="w-full max-w-md">
//         <CardHeader>
//           <CardTitle>Login</CardTitle>
//           <CardDescription>Sign in to your HR management account</CardDescription>
//         </CardHeader>
//         <CardContent>
//           <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
//             <FieldGroup>
//               <FieldLabel htmlFor="email">Email</FieldLabel>
//               <Input
//                 id="email"
//                 type="email"
//                 placeholder="you@example.com"
//                 {...register('email')}
//               />
//               {errors.email && (
//                 <p className="text-sm text-destructive">{errors.email.message}</p>
//               )}
//             </FieldGroup>

//             <FieldGroup>
//               <FieldLabel htmlFor="password">Password</FieldLabel>
//               <Input
//                 id="password"
//                 type="password"
//                 placeholder="Enter your password"
//                 {...register('password')}
//               />
//               {errors.password && (
//                 <p className="text-sm text-destructive">{errors.password.message}</p>
//               )}
//             </FieldGroup>

//             <Button type="submit" className="w-full" disabled={isLoading}>
//               {isLoading ? 'Signing in...' : 'Sign in'}
//             </Button>
//           </form>

//           <div className="mt-4 text-center text-sm">
//             Don't have an account?{' '}
//             <Link href="/signup" className="text-primary hover:underline">
//               Sign up
//             </Link>
//           </div>
//         </CardContent>
//       </Card>
//     </div>
//   )
// }









// 'use client'

// import { useState } from 'react'
// import { useRouter } from 'next/navigation'
// import { useForm } from 'react-hook-form'
// import { zodResolver } from '@hookform/resolvers/zod'
// import { z } from 'zod'
// import { useAuth } from '@/hooks/useAuth'
// import { ApiError } from '@/lib/api'
// import { toast } from 'sonner'
// import Link from 'next/link'
// import { Zap, Mail, Lock, ArrowRight, Loader2 } from 'lucide-react'

// const loginSchema = z.object({
//   email: z.string().email('Invalid email address'),
//   password: z.string().min(1, 'Password is required'),
// })
// type LoginFormData = z.infer<typeof loginSchema>

// export default function LoginPage() {
//   const router = useRouter()
//   const { login } = useAuth()
//   const [isLoading, setIsLoading] = useState(false)

//   const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
//     resolver: zodResolver(loginSchema),
//   })

//   const onSubmit = async (data: LoginFormData) => {
//     setIsLoading(true)
//     try {
//       await login(data.email, data.password)
//       toast.success('Welcome back')
//       const role = localStorage.getItem('role')
//       router.push(role === 'candidate' ? '/dashboard/candidate' : '/dashboard/hr')
//     } catch (error) {
//       toast.error(error instanceof ApiError ? error.message : 'Login failed')
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
//       {/* Background glow blobs */}
//       <div className="absolute inset-0 pointer-events-none">
//         <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10"
//           style={{ background: 'radial-gradient(circle, oklch(0.62 0.19 264), transparent 70%)', filter: 'blur(60px)' }} />
//         <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full opacity-8"
//           style={{ background: 'radial-gradient(circle, oklch(0.65 0.18 300), transparent 70%)', filter: 'blur(80px)' }} />
//       </div>

//       <div className="w-full max-w-sm relative animate-page-in">
//         {/* Logo */}
//         <div className="flex flex-col items-center mb-8">
//           <div className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center glow-primary mb-4">
//             <Zap className="w-6 h-6 text-white" />
//           </div>
//           <h1 className="text-2xl font-bold text-foreground">Welcome back</h1>
//           <p className="text-sm text-muted-foreground mt-1">Sign in to your account</p>
//         </div>

//         {/* Card */}
//         <div className="glass rounded-2xl p-6 glow-card">
//           <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
//             {/* Email */}
//             <div className="space-y-1.5">
//               <label htmlFor="email" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
//                 Email
//               </label>
//               <div className="relative">
//                 <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
//                 <input
//                   id="email"
//                   type="email"
//                   autoComplete="email"
//                   placeholder="you@example.com"
//                   {...register('email')}
//                   className="w-full pl-9 pr-4 py-2.5 rounded-lg text-sm text-foreground placeholder:text-muted-foreground/50 transition-all duration-150 outline-none focus:ring-2 focus:ring-primary/40"
//                   style={{
//                     background: 'oklch(0.20 0.016 258)',
//                     border: '1px solid oklch(0.28 0.018 258)',
//                     WebkitTextFillColor: 'oklch(0.94 0.008 250)',
//                   }}
//                 />
//               </div>
//               {errors.email && <p className="text-xs text-destructive mt-1">{errors.email.message}</p>}
//             </div>

//             {/* Password */}
//             <div className="space-y-1.5">
//               <label htmlFor="password" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
//                 Password
//               </label>
//               <div className="relative">
//                 <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
//                 <input
//                   id="password"
//                   type="password"
//                   autoComplete="current-password"
//                   placeholder="••••••••"
//                   {...register('password')}
//                   className="w-full pl-9 pr-4 py-2.5 rounded-lg text-sm text-foreground placeholder:text-muted-foreground/50 transition-all duration-150 outline-none focus:ring-2 focus:ring-primary/40"
//                   style={{
//                     background: 'oklch(0.20 0.016 258)',
//                     border: '1px solid oklch(0.28 0.018 258)',
//                     WebkitTextFillColor: 'oklch(0.94 0.008 250)',
//                   }}
//                 />
//               </div>
//               {errors.password && <p className="text-xs text-destructive mt-1">{errors.password.message}</p>}
//             </div>

//             {/* Submit */}
//             <button
//               type="submit"
//               disabled={isLoading}
//               className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold text-white transition-all duration-150 mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
//               style={{
//                 background: isLoading
//                   ? 'oklch(0.50 0.14 264)'
//                   : 'linear-gradient(135deg, oklch(0.55 0.22 264) 0%, oklch(0.62 0.19 290) 100%)',
//                 boxShadow: isLoading ? 'none' : '0 4px 20px -4px oklch(0.62 0.19 264 / 0.5)',
//               }}
//             >
//               {isLoading ? (
//                 <Loader2 className="w-4 h-4 animate-spin" />
//               ) : (
//                 <>Sign in <ArrowRight className="w-4 h-4" /></>
//               )}
//             </button>
//           </form>

//           <div className="mt-5 pt-4 border-t border-border/40 text-center text-xs text-muted-foreground">
//             Don't have an account?{' '}
//             <Link href="/signup" className="text-primary hover:text-primary/80 font-medium transition-colors">
//               Sign up
//             </Link>
//           </div>
//         </div>
//       </div>

//       {/* Fix browser autofill white background globally */}
//       <style>{`
//         input:-webkit-autofill,
//         input:-webkit-autofill:hover,
//         input:-webkit-autofill:focus,
//         input:-webkit-autofill:active {
//           -webkit-box-shadow: 0 0 0 999px oklch(0.20 0.016 258) inset !important;
//           -webkit-text-fill-color: oklch(0.94 0.008 250) !important;
//           caret-color: oklch(0.94 0.008 250) !important;
//           transition: background-color 9999s ease-in-out 0s;
//         }
//       `}</style>
//     </div>
//   )
// }



'use client'

// app/(auth)/login/page.tsx

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuth } from '@/hooks/useAuth'
import { ApiError } from '@/lib/api'
import { toast } from 'sonner'
import Link from 'next/link'
import { Zap, Mail, Lock, ArrowRight, Loader2 } from 'lucide-react'

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})
type LoginFormData = z.infer<typeof loginSchema>

export default function LoginPage() {
  const router = useRouter()
  const { login, redirectToDashboard } = useAuth()
  const [isLoading, setIsLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true)
    try {
      const response = await login(data.email, data.password)
      toast.success('Welcome back')
      // ✅ redirectToDashboard handles all 3 roles: candidate / hr_manager / admin
      router.push(redirectToDashboard(response.role))
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Login failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, oklch(0.62 0.19 264), transparent 70%)', filter: 'blur(60px)' }} />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full opacity-8"
          style={{ background: 'radial-gradient(circle, oklch(0.65 0.18 300), transparent 70%)', filter: 'blur(80px)' }} />
      </div>

      <div className="w-full max-w-sm relative animate-page-in">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center glow-primary mb-4">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Welcome back</h1>
          <p className="text-sm text-muted-foreground mt-1">Sign in to your account</p>
        </div>

        {/* Card */}
        <div className="glass rounded-2xl p-6 glow-card">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  {...register('email')}
                  className="w-full pl-9 pr-4 py-2.5 rounded-lg text-sm text-foreground placeholder:text-muted-foreground/50 transition-all duration-150 outline-none focus:ring-2 focus:ring-primary/40"
                  style={{
                    background: 'oklch(0.20 0.016 258)',
                    border: '1px solid oklch(0.28 0.018 258)',
                    WebkitTextFillColor: 'oklch(0.94 0.008 250)',
                  }}
                />
              </div>
              {errors.email && <p className="text-xs text-destructive mt-1">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label htmlFor="password" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  {...register('password')}
                  className="w-full pl-9 pr-4 py-2.5 rounded-lg text-sm text-foreground placeholder:text-muted-foreground/50 transition-all duration-150 outline-none focus:ring-2 focus:ring-primary/40"
                  style={{
                    background: 'oklch(0.20 0.016 258)',
                    border: '1px solid oklch(0.28 0.018 258)',
                    WebkitTextFillColor: 'oklch(0.94 0.008 250)',
                  }}
                />
              </div>
              {errors.password && <p className="text-xs text-destructive mt-1">{errors.password.message}</p>}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold text-white transition-all duration-150 mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
              style={{
                background: isLoading
                  ? 'oklch(0.50 0.14 264)'
                  : 'linear-gradient(135deg, oklch(0.55 0.22 264) 0%, oklch(0.62 0.19 290) 100%)',
                boxShadow: isLoading ? 'none' : '0 4px 20px -4px oklch(0.62 0.19 264 / 0.5)',
              }}
            >
              {isLoading
                ? <Loader2 className="w-4 h-4 animate-spin" />
                : <> Sign in <ArrowRight className="w-4 h-4" /> </>
              }
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-border/40 text-center text-xs text-muted-foreground">
            Don't have an account?{' '}
            <Link href="/signup" className="text-primary hover:text-primary/80 font-medium transition-colors">
              Sign up
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        input:-webkit-autofill,
        input:-webkit-autofill:hover,
        input:-webkit-autofill:focus,
        input:-webkit-autofill:active {
          -webkit-box-shadow: 0 0 0 999px oklch(0.20 0.016 258) inset !important;
          -webkit-text-fill-color: oklch(0.94 0.008 250) !important;
          caret-color: oklch(0.94 0.008 250) !important;
          transition: background-color 9999s ease-in-out 0s;
        }
      `}</style>
    </div>
  )
}