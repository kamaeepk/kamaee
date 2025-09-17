'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'

export default function AuthCallbackPage() {
    const router = useRouter()
    const supabase = createClient()

    useEffect(() => {
        const handleAuthCallback = async () => {
            try {
                const { data, error } = await supabase.auth.getSession()

                if (error) {
                    console.error('Auth callback error:', error)
                    router.push('/auth/signin?error=callback_failed')
                    return
                }

                if (data.session) {
                    // User is authenticated, redirect to dashboard
                    const user = data.session.user

                    // Get user profile to determine role
                    const { data: profile } = await supabase
                        .from('users')
                        .select('role')
                        .eq('id', user.id)
                        .single()

                    if (profile) {
                        switch (profile.role) {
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
                    } else {
                        router.push('/')
                    }
                } else {
                    // No session, redirect to signin
                    router.push('/auth/signin')
                }
            } catch (error) {
                console.error('Unexpected error in auth callback:', error)
                router.push('/auth/signin?error=unexpected')
            }
        }

        handleAuthCallback()
    }, [router, supabase])

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
            <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full mb-4 animate-spin">
                    <div className="w-3 h-3 bg-white rounded-full"></div>
                </div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Completing Your Registration</h1>
                <p className="text-gray-600">Please wait while we set up your account...</p>
            </div>
        </div>
    )
}