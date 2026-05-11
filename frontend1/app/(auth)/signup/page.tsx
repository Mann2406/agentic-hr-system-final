// 'use client'

// import { useState } from 'react'
// import { useRouter } from 'next/navigation'
// import { useForm, Controller } from 'react-hook-form'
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
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from '@/components/ui/select'

// const signupSchema = z.object({
//   email: z.string().email('Invalid email address'),
//   password: z.string().min(6, 'Password must be at least 6 characters'),
//   fullName: z.string().min(1, 'Full name is required'),
//   role: z.enum(['candidate', 'hr_manager', 'admin'], {
//     required_error: 'Please select a role',
//   }),
// })

// type SignupFormData = z.infer<typeof signupSchema>

// export default function SignupPage() {
//   const router = useRouter()
//   const { signup } = useAuth()
//   const [isLoading, setIsLoading] = useState(false)

//   const {
//     register,
//     handleSubmit,
//     control,                    // ← add this
//     formState: { errors },
//   } = useForm<SignupFormData>({
//     resolver: zodResolver(signupSchema),
//   })

//   const onSubmit = async (data: SignupFormData) => {
//     setIsLoading(true)
//     try {
//       await signup(data.email, data.password, data.fullName, data.role)
//       toast.success('Account created successfully')
//       if (data.role === 'candidate') {
//         router.push('/dashboard/candidate')
//       } else {
//         router.push('/dashboard/hr')   // covers hr_manager and admin
//       }
//     } catch (error) {
//       if (error instanceof ApiError) {
//         toast.error(error.message)
//       } else {
//         toast.error('Signup failed')
//       }
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-background p-4">
//       <Card className="w-full max-w-md">
//         <CardHeader>
//           <CardTitle>Sign Up</CardTitle>
//           <CardDescription>Create your HR system account</CardDescription>
//         </CardHeader>
//         <CardContent>
//           <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
//             <FieldGroup>
//               <FieldLabel htmlFor="fullName">Full Name</FieldLabel>
//               <Input
//                 id="fullName"
//                 placeholder="John Doe"
//                 {...register('fullName')}
//               />
//               {errors.fullName && (
//                 <p className="text-sm text-destructive">{errors.fullName.message}</p>
//               )}
//             </FieldGroup>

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

//             <FieldGroup>
//               <FieldLabel htmlFor="role">Role</FieldLabel>
//               <Controller
//                 name="role"
//                 control={control}
//                 render={({ field }) => (
//                   <Select
//                     value={field.value}
//                     onValueChange={field.onChange}
//                     disabled={isLoading}
//                   >
//                     <SelectTrigger id="role">
//                       <SelectValue placeholder="Select your role" />
//                     </SelectTrigger>
//                     <SelectContent>
//                       <SelectItem value="candidate">Candidate</SelectItem>
//                       <SelectItem value="hr_manager">HR Manager</SelectItem>
//                       <SelectItem value="admin">Admin</SelectItem>
//                     </SelectContent>
//                   </Select>
//                 )}
//               />
//               {errors.role && (
//                 <p className="text-sm text-destructive">{errors.role.message}</p>
//               )}
//             </FieldGroup>

//             <Button type="submit" className="w-full" disabled={isLoading}>
//               {isLoading ? 'Creating account...' : 'Sign up'}
//             </Button>
//           </form>

//           <div className="mt-4 text-center text-sm">
//             Already have an account?{' '}
//             <Link href="/login" className="text-primary hover:underline">
//               Login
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
// import { useForm, Controller } from 'react-hook-form'
// import { zodResolver } from '@hookform/resolvers/zod'
// import { z } from 'zod'
// import { useAuth } from '@/hooks/useAuth'
// import { ApiError } from '@/lib/api'
// import { toast } from 'sonner'
// import Link from 'next/link'
// import { Zap, Mail, Lock, User, ArrowRight, Loader2, ChevronDown } from 'lucide-react'

// const signupSchema = z.object({
//   email: z.string().email('Invalid email address'),
//   password: z.string().min(6, 'Password must be at least 6 characters'),
//   fullName: z.string().min(1, 'Full name is required'),
//   role: z.enum(['candidate', 'hr_manager', 'admin'], { required_error: 'Please select a role' }),
// })
// type SignupFormData = z.infer<typeof signupSchema>

// const roleOptions = [
//   { value: 'candidate',   label: 'Candidate',   desc: 'Browse and apply for jobs' },
//   { value: 'hr_manager',  label: 'HR Manager',  desc: 'Manage hiring pipeline' },
//   { value: 'admin',       label: 'Admin',        desc: 'Full system access' },
// ]

// const inputStyle = {
//   background: 'oklch(0.20 0.016 258)',
//   border: '1px solid oklch(0.28 0.018 258)',
//   WebkitTextFillColor: 'oklch(0.94 0.008 250)',
// }

// export default function SignupPage() {
//   const router = useRouter()
//   const { signup } = useAuth()
//   const [isLoading, setIsLoading] = useState(false)

//   const { register, handleSubmit, control, formState: { errors } } = useForm<SignupFormData>({
//     resolver: zodResolver(signupSchema),
//   })

//   const onSubmit = async (data: SignupFormData) => {
//     setIsLoading(true)
//     try {
//       await signup(data.email, data.password, data.fullName, data.role)
//       toast.success('Account created successfully')
//       router.push(data.role === 'candidate' ? '/dashboard/candidate' : '/dashboard/hr')
//     } catch (error) {
//       toast.error(error instanceof ApiError ? error.message : 'Signup failed')
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
//       {/* Background blobs */}
//       <div className="absolute inset-0 pointer-events-none">
//         <div className="absolute top-1/3 right-1/4 w-96 h-96 rounded-full opacity-10"
//           style={{ background: 'radial-gradient(circle, oklch(0.62 0.19 264), transparent 70%)', filter: 'blur(60px)' }} />
//         <div className="absolute bottom-1/3 left-1/4 w-80 h-80 rounded-full opacity-8"
//           style={{ background: 'radial-gradient(circle, oklch(0.68 0.18 155), transparent 70%)', filter: 'blur(80px)' }} />
//       </div>

//       <div className="w-full max-w-sm relative animate-page-in">
//         {/* Logo */}
//         <div className="flex flex-col items-center mb-8">
//           <div className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center glow-primary mb-4">
//             <Zap className="w-6 h-6 text-white" />
//           </div>
//           <h1 className="text-2xl font-bold text-foreground">Create account</h1>
//           <p className="text-sm text-muted-foreground mt-1">Join the HR platform</p>
//         </div>

//         <div className="glass rounded-2xl p-6 glow-card">
//           <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

//             {/* Full Name */}
//             <div className="space-y-1.5">
//               <label htmlFor="fullName" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Full Name</label>
//               <div className="relative">
//                 <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
//                 <input
//                   id="fullName"
//                   type="text"
//                   autoComplete="name"
//                   placeholder="John Doe"
//                   {...register('fullName')}
//                   className="w-full pl-9 pr-4 py-2.5 rounded-lg text-sm text-foreground placeholder:text-muted-foreground/50 transition-all duration-150 outline-none focus:ring-2 focus:ring-primary/40"
//                   style={inputStyle}
//                 />
//               </div>
//               {errors.fullName && <p className="text-xs text-destructive">{errors.fullName.message}</p>}
//             </div>

//             {/* Email */}
//             <div className="space-y-1.5">
//               <label htmlFor="email" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Email</label>
//               <div className="relative">
//                 <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
//                 <input
//                   id="email"
//                   type="email"
//                   autoComplete="email"
//                   placeholder="you@example.com"
//                   {...register('email')}
//                   className="w-full pl-9 pr-4 py-2.5 rounded-lg text-sm text-foreground placeholder:text-muted-foreground/50 transition-all duration-150 outline-none focus:ring-2 focus:ring-primary/40"
//                   style={inputStyle}
//                 />
//               </div>
//               {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
//             </div>

//             {/* Password */}
//             <div className="space-y-1.5">
//               <label htmlFor="password" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Password</label>
//               <div className="relative">
//                 <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
//                 <input
//                   id="password"
//                   type="password"
//                   autoComplete="new-password"
//                   placeholder="Min. 6 characters"
//                   {...register('password')}
//                   className="w-full pl-9 pr-4 py-2.5 rounded-lg text-sm text-foreground placeholder:text-muted-foreground/50 transition-all duration-150 outline-none focus:ring-2 focus:ring-primary/40"
//                   style={inputStyle}
//                 />
//               </div>
//               {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
//             </div>

//             {/* Role — native select to avoid shadcn issues */}
//             <div className="space-y-1.5">
//               <label htmlFor="role" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Role</label>
//               <Controller
//                 name="role"
//                 control={control}
//                 render={({ field }) => (
//                   <div className="relative">
//                     <select
//                       id="role"
//                       value={field.value ?? ''}
//                       onChange={field.onChange}
//                       disabled={isLoading}
//                       className="w-full appearance-none px-4 py-2.5 pr-9 rounded-lg text-sm transition-all duration-150 outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer"
//                       style={{
//                         ...inputStyle,
//                         color: field.value ? 'oklch(0.94 0.008 250)' : 'oklch(0.55 0.01 255)',
//                       }}
//                     >
//                       <option value="" disabled style={{ background: 'oklch(0.20 0.016 258)', color: 'oklch(0.55 0.01 255)' }}>
//                         Select your role
//                       </option>
//                       {roleOptions.map(opt => (
//                         <option key={opt.value} value={opt.value}
//                           style={{ background: 'oklch(0.20 0.016 258)', color: 'oklch(0.94 0.008 250)' }}>
//                           {opt.label}
//                         </option>
//                       ))}
//                     </select>
//                     <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
//                   </div>
//                 )}
//               />
//               {errors.role && <p className="text-xs text-destructive">{errors.role.message}</p>}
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
//               {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <> Create account <ArrowRight className="w-4 h-4" /></>}
//             </button>
//           </form>

//           <div className="mt-5 pt-4 border-t border-border/40 text-center text-xs text-muted-foreground">
//             Already have an account?{' '}
//             <Link href="/login" className="text-primary hover:text-primary/80 font-medium transition-colors">Login</Link>
//           </div>
//         </div>
//       </div>

//       {/* Fix autofill white flash */}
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

// app/(auth)/signup/page.tsx

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuth } from '@/hooks/useAuth'
import { ApiError } from '@/lib/api'
import { toast } from 'sonner'
import Link from 'next/link'
import { Zap, Mail, Lock, User, ArrowRight, Loader2, ChevronDown } from 'lucide-react'

const signupSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  fullName: z.string().min(1, 'Full name is required'),
  role: z.enum(['candidate', 'hr_manager', 'admin'], {
    required_error: 'Please select a role',
  }),
})
type SignupFormData = z.infer<typeof signupSchema>

const roleOptions = [
  { value: 'candidate',  label: 'Candidate'  },
  { value: 'hr_manager', label: 'HR Manager' },
  { value: 'admin',      label: 'Admin'      },
]

const inputStyle = {
  background: 'oklch(0.20 0.016 258)',
  border: '1px solid oklch(0.28 0.018 258)',
  WebkitTextFillColor: 'oklch(0.94 0.008 250)',
}

export default function SignupPage() {
  const router = useRouter()
  const { signup, redirectToDashboard } = useAuth()
  const [isLoading, setIsLoading] = useState(false)

  const { register, handleSubmit, control, formState: { errors } } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
  })

  const onSubmit = async (data: SignupFormData) => {
    setIsLoading(true)
    try {
      const response = await signup(data.email, data.password, data.fullName, data.role)
      toast.success('Account created successfully')
      // ✅ redirectToDashboard handles all 3 roles: candidate / hr_manager / admin
      router.push(redirectToDashboard(response.role))
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Signup failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 right-1/4 w-96 h-96 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, oklch(0.62 0.19 264), transparent 70%)', filter: 'blur(60px)' }} />
        <div className="absolute bottom-1/3 left-1/4 w-80 h-80 rounded-full opacity-8"
          style={{ background: 'radial-gradient(circle, oklch(0.68 0.18 155), transparent 70%)', filter: 'blur(80px)' }} />
      </div>

      <div className="w-full max-w-sm relative animate-page-in">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center glow-primary mb-4">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Create account</h1>
          <p className="text-sm text-muted-foreground mt-1">Join the HR platform</p>
        </div>

        <div className="glass rounded-2xl p-6 glow-card">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

            {/* Full Name */}
            <div className="space-y-1.5">
              <label htmlFor="fullName" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <input
                  id="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="John Doe"
                  {...register('fullName')}
                  className="w-full pl-9 pr-4 py-2.5 rounded-lg text-sm text-foreground placeholder:text-muted-foreground/50 transition-all duration-150 outline-none focus:ring-2 focus:ring-primary/40"
                  style={inputStyle}
                />
              </div>
              {errors.fullName && <p className="text-xs text-destructive">{errors.fullName.message}</p>}
            </div>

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
                  style={inputStyle}
                />
              </div>
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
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
                  autoComplete="new-password"
                  placeholder="Min. 6 characters"
                  {...register('password')}
                  className="w-full pl-9 pr-4 py-2.5 rounded-lg text-sm text-foreground placeholder:text-muted-foreground/50 transition-all duration-150 outline-none focus:ring-2 focus:ring-primary/40"
                  style={inputStyle}
                />
              </div>
              {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
            </div>

            {/* Role */}
            <div className="space-y-1.5">
              <label htmlFor="role" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Role
              </label>
              <Controller
                name="role"
                control={control}
                render={({ field }) => (
                  <div className="relative">
                    <select
                      id="role"
                      value={field.value ?? ''}
                      onChange={field.onChange}
                      disabled={isLoading}
                      className="w-full appearance-none px-4 py-2.5 pr-9 rounded-lg text-sm transition-all duration-150 outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer"
                      style={{
                        ...inputStyle,
                        color: field.value ? 'oklch(0.94 0.008 250)' : 'oklch(0.55 0.01 255)',
                      }}
                    >
                      <option value="" disabled
                        style={{ background: 'oklch(0.20 0.016 258)', color: 'oklch(0.55 0.01 255)' }}>
                        Select your role
                      </option>
                      {roleOptions.map(opt => (
                        <option key={opt.value} value={opt.value}
                          style={{ background: 'oklch(0.20 0.016 258)', color: 'oklch(0.94 0.008 250)' }}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  </div>
                )}
              />
              {errors.role && <p className="text-xs text-destructive">{errors.role.message}</p>}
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
                : <> Create account <ArrowRight className="w-4 h-4" /> </>
              }
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-border/40 text-center text-xs text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="text-primary hover:text-primary/80 font-medium transition-colors">
              Login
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