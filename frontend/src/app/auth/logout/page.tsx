'use client'

import { useEffect } from 'react'
import { useAuth } from '@/lib/auth-provider'
import { useRouter } from 'next/navigation'

export default function LogoutPage() {
    const { signOut, loading } = useAuth()
    const router = useRouter()

    useEffect(() => {
        const handleLogout = async () => {
            try {
                await signOut()
            } catch (error) {
                console.error('Logout error:', error)
                router.push('/') // Fallback redirect if signOut fails
            }
        }

        handleLogout()
    }, [signOut, router])

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
            <div className="max-w-md w-full text-center">
                <div className="card">
                    <h1 className="text-2xl font-bold text-secondary-900 mb-4">Signing Out</h1>
                    <p className="text-secondary-600 mb-6">Please wait while we sign you out...</p>
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                </div>
            </div>
        </div>
    )
}