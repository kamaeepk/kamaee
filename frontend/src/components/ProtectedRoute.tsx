'use client'

import { useAuth } from '@/lib/auth-provider'
import { useRouter } from 'next/navigation'
import { useEffect, ReactNode } from 'react'

interface ProtectedRouteProps {
    children: ReactNode
    allowedRoles?: ('buyer' | 'seller' | 'admin')[]
    redirectTo?: string
}

export function ProtectedRoute({
    children,
    allowedRoles = ['buyer', 'seller', 'admin'],
    redirectTo
}: ProtectedRouteProps) {
    const { user, loading } = useAuth()
    const router = useRouter()

    useEffect(() => {
        if (!loading) {
            // Not authenticated
            if (!user) {
                router.push('/auth/signin')
                return
            }

            // User has role but not allowed for this route
            if (!allowedRoles.includes(user.role)) {
                if (redirectTo) {
                    router.push(redirectTo)
                } else {
                    // Default role-based redirect
                    switch (user.role) {
                        case 'admin':
                            router.push('/admin')
                            break
                        case 'seller':
                            router.push('/dashboard/seller')
                            break
                        case 'buyer':
                            router.push('/dashboard/buyer')
                            break
                        default:
                            router.push('/')
                    }
                }
                return
            }
        }
    }, [user, loading, router, allowedRoles, redirectTo])

    // Show loading spinner while checking auth
    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
        )
    }

    // Don't render if not authenticated or not authorized
    if (!user || !allowedRoles.includes(user.role)) {
        return null
    }

    return <>{children}</>
}