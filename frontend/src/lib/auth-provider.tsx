'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from './supabase'
import { AuthState, User } from '@/types'

const AuthContext = createContext<AuthState & {
    signIn: (email: string, password: string) => Promise<void>
    signUp: (email: string, password: string, name: string, role: 'buyer' | 'seller') => Promise<void>
    signOut: () => Promise<void>
    redirectToDashboard: () => void
}>({
    user: null,
    loading: true,
    signIn: async () => { },
    signUp: async () => { },
    signOut: async () => { },
    redirectToDashboard: () => { },
})

export const useAuth = () => {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider')
    }
    return context
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)
    const supabase = createClient()
    const router = useRouter()

    // Function to redirect based on user role
    const redirectToDashboard = () => {
        if (!user) return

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

    useEffect(() => {
        // Get initial session
        const getSession = async () => {
            const { data: { session } } = await supabase.auth.getSession()
            if (session?.user) {
                // Fetch user profile from our custom users table
                const { data: profile } = await supabase
                    .from('users')
                    .select('*')
                    .eq('id', session.user.id)
                    .single()

                if (profile) {
                    setUser(profile)
                }
            }
            setLoading(false)
        }

        getSession()

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event, session) => {
                if (session?.user) {
                    const { data: profile } = await supabase
                        .from('users')
                        .select('*')
                        .eq('id', session.user.id)
                        .single()

                    if (profile) {
                        setUser(profile)

                        // Auto-redirect on sign in
                        if (event === 'SIGNED_IN') {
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
                        }
                    }
                } else {
                    setUser(null)
                }
                setLoading(false)
            }
        )

        return () => subscription.unsubscribe()
    }, [])

    const signIn = async (email: string, password: string) => {
        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        })
        if (error) throw error
    }

    const signUp = async (email: string, password: string, name: string, role: 'buyer' | 'seller') => {
        // Try a minimal signup first without metadata to isolate the issue
        const { data, error } = await supabase.auth.signUp({
            email,
            password
        })

        if (error) {
            console.error('Supabase Auth Error:', error)
            throw error
        }

        if (!data.user) {
            throw new Error('User creation failed - no user data returned')
        }

        console.log('Auth user successfully created:', data.user.id)

        // Now manually create the user profile since the trigger isn't working
        try {
            const { error: profileError } = await supabase
                .from('users')
                .insert({
                    id: data.user.id,
                    email: email,
                    name: name,
                    role: role,
                    suspended: false
                })

            if (profileError) {
                console.error('Profile creation error:', profileError)
                throw new Error(`Failed to create user profile: ${profileError.message}`)
            }

            console.log('User profile created successfully')
        } catch (profileError: any) {
            console.error('Failed to create user profile:', profileError)
            throw new Error(`Profile creation failed: ${profileError.message}`)
        }
    }

    const signOut = async () => {
        try {
            const { error } = await supabase.auth.signOut()
            if (error) throw error

            // Clear local user state
            setUser(null)

            // Redirect to home page
            router.push('/')
        } catch (error) {
            console.error('Error signing out:', error)
            throw error
        }
    }

    return (
        <AuthContext.Provider value={{
            user,
            loading,
            signIn,
            signUp,
            signOut,
            redirectToDashboard,
        }}>
            {children}
        </AuthContext.Provider>
    )
}