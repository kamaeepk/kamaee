'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-provider'

export default function DashboardPage() {
    const { user, loading } = useAuth()
    const router = useRouter()

    useEffect(() => {
        if (!loading) {
            if (!user) {
                router.push('/auth/signin')
            } else {
                // Redirect to appropriate dashboard based on user role
                switch (user.role) {
                    case 'buyer':
                        router.push('/dashboard/buyer')
                        break
                    case 'seller':
                        router.push('/dashboard/seller')
                        break
                    case 'admin':
                        router.push('/admin')
                        break
                    default:
                        router.push('/')
                }
            }
        }
    }, [user, loading, router])

    // Show loading while redirecting
    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Redirecting to your dashboard...</p>
            </div>
        </div>
    )
}