// 'use client'

// import { useCallback, useEffect, useState } from 'react'
// import { apiFetch } from '@/lib/api'
// import { AuthResponse, Profile } from '@/lib/types'

// interface AuthState {
//   accessToken: string | null
//   refreshToken: string | null
//   role: string | null
//   isLoading: boolean
//   isAuthenticated: boolean
// }

// export function useAuth() {
//   const [state, setState] = useState<AuthState>({
//     accessToken: null,
//     refreshToken: null,
//     role: null,
//     isLoading: true,
//     isAuthenticated: false,
//   })

//   // Initialize from localStorage
//   useEffect(() => {
//     const accessToken = localStorage.getItem('access_token')
//     const refreshToken = localStorage.getItem('refresh_token')
//     const role = localStorage.getItem('role')

//     setState({
//       accessToken,
//       refreshToken,
//       role,
//       isLoading: false,
//       isAuthenticated: !!accessToken,
//     })
//   }, [])

//   const login = useCallback(
//     async (email: string, password: string) => {
//       try {
//         const response = await apiFetch<AuthResponse>('/api/v1/auth/login', {
//           method: 'POST',
//           body: JSON.stringify({ email, password }),
//         })

//         localStorage.setItem('access_token', response.access_token)
//         localStorage.setItem('refresh_token', response.refresh_token)
//         localStorage.setItem('role', response.role)

//         setState({
//           accessToken: response.access_token,
//           refreshToken: response.refresh_token,
//           role: response.role,
//           isLoading: false,
//           isAuthenticated: true,
//         })

//         return response
//       } catch (error) {
//         throw error
//       }
//     },
//     []
//   )

//   // const signup = useCallback(
//   //   async (email: string, password: string, fullName: string, role: string) => {
//   //     try {
//   //       const response = await apiFetch<AuthResponse>('/api/v1/auth/signup', {
//   //         method: 'POST',
//   //         body: JSON.stringify({
//   //           email,
//   //           password,
//   //           full_name: fullName,
//   //           role,
//   //         }),
//   //       })

//   //       localStorage.setItem('access_token', response.access_token)
//   //       localStorage.setItem('refresh_token', response.refresh_token)
//   //       localStorage.setItem('role', response.role)

//   //       setState({
//   //         accessToken: response.access_token,
//   //         refreshToken: response.refresh_token,
//   //         role: response.role,
//   //         isLoading: false,
//   //         isAuthenticated: true,
//   //       })

//   //       return response
//   //     } catch (error) {
//   //       throw error
//   //     }
//   //   },
//   //   []
//   // )

//   const signup = useCallback(
//     async (email: string, password: string, fullName: string, role: string) => {
//       // Step 1 — create the account
//       await apiFetch('/api/v1/auth/signup', {
//         method: 'POST',
//         body: JSON.stringify({
//           email,
//           password,
//           full_name: fullName,
//           role,
//         }),
//       })
  
//       // Step 2 — immediately log in to get tokens
//       const loginResponse = await apiFetch<AuthResponse>('/api/v1/auth/login', {
//         method: 'POST',
//         body: JSON.stringify({ email, password }),
//       })
  
//       localStorage.setItem('access_token', loginResponse.access_token)
//       localStorage.setItem('refresh_token', loginResponse.refresh_token)
//       localStorage.setItem('role', loginResponse.role)
  
//       setState({
//         accessToken: loginResponse.access_token,
//         refreshToken: loginResponse.refresh_token,
//         role: loginResponse.role,
//         isLoading: false,
//         isAuthenticated: true,
//       })
  
//       return loginResponse
//     },
//     []
//   )

//   const logout = useCallback(async () => {
//     try {
//       await apiFetch('/api/v1/auth/logout', {
//         method: 'POST',
//       })
//     } catch (error) {
//       console.error('Logout error:', error)
//     } finally {
//       localStorage.removeItem('access_token')
//       localStorage.removeItem('refresh_token')
//       localStorage.removeItem('role')

//       setState({
//         accessToken: null,
//         refreshToken: null,
//         role: null,
//         isLoading: false,
//         isAuthenticated: false,
//       })

//       window.location.href = '/login'
//     }
//   }, [])

//   const getMe = useCallback(async () => {
//     try {
//       const response = await apiFetch<Profile>('/api/v1/auth/me')
//       return response
//     } catch (error) {
//       throw error
//     }
//   }, [])

//   return {
//     ...state,
//     login,
//     signup,
//     logout,
//     getMe,
//   }
// }



'use client'

// hooks/useAuth.ts

import { useCallback, useEffect, useState } from 'react'
import { apiFetch } from '@/lib/api'
import { AuthResponse, Profile } from '@/lib/types'

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  role: string | null
  isLoading: boolean
  isAuthenticated: boolean
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    accessToken: null,
    refreshToken: null,
    role: null,
    isLoading: true,
    isAuthenticated: false,
  })

  // Initialize from localStorage
  useEffect(() => {
    const accessToken = localStorage.getItem('access_token')
    const refreshToken = localStorage.getItem('refresh_token')
    const role = localStorage.getItem('role')

    setState({
      accessToken,
      refreshToken,
      role,
      isLoading: false,
      isAuthenticated: !!accessToken,
    })
  }, [])

  const login = useCallback(
    async (email: string, password: string) => {
      const response = await apiFetch<AuthResponse>('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })

      localStorage.setItem('access_token', response.access_token)
      localStorage.setItem('refresh_token', response.refresh_token)
      localStorage.setItem('role', response.role)

      setState({
        accessToken: response.access_token,
        refreshToken: response.refresh_token,
        role: response.role,
        isLoading: false,
        isAuthenticated: true,
      })

      return response
    },
    []
  )

  const signup = useCallback(
    async (email: string, password: string, fullName: string, role: string) => {
      // Step 1 — create the account
      await apiFetch('/api/v1/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
          email,
          password,
          full_name: fullName,
          role,
        }),
      })

      // Step 2 — immediately log in to get real tokens + role from DB
      const loginResponse = await apiFetch<AuthResponse>('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })

      localStorage.setItem('access_token', loginResponse.access_token)
      localStorage.setItem('refresh_token', loginResponse.refresh_token)
      localStorage.setItem('role', loginResponse.role)

      setState({
        accessToken: loginResponse.access_token,
        refreshToken: loginResponse.refresh_token,
        role: loginResponse.role,
        isLoading: false,
        isAuthenticated: true,
      })

      return loginResponse
    },
    []
  )

  const logout = useCallback(async () => {
    try {
      await apiFetch('/api/v1/auth/logout', { method: 'POST' })
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('role')

      setState({
        accessToken: null,
        refreshToken: null,
        role: null,
        isLoading: false,
        isAuthenticated: false,
      })

      window.location.href = '/'
    }
  }, [])

  const getMe = useCallback(async () => {
    const response = await apiFetch<Profile>('/api/v1/auth/me')
    return response
  }, [])

  // ── Helper: redirect to correct dashboard based on role ──────────────────
  const redirectToDashboard = useCallback((role: string | null) => {
    if (role === 'candidate') return '/dashboard/candidate'
    if (role === 'admin')     return '/dashboard/admin'
    return '/dashboard/hr'   // hr_manager
  }, [])

  return {
    ...state,
    login,
    signup,
    logout,
    getMe,
    redirectToDashboard,
  }
}