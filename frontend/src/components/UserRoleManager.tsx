'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'

interface UserRoleManagerProps {
    userId: string
    currentRole: 'buyer' | 'seller' | 'admin'
    onRoleUpdate?: () => void
}

export function UserRoleManager({ userId, currentRole, onRoleUpdate }: UserRoleManagerProps) {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const supabase = createClient()

    const updateUserRole = async (newRole: 'buyer' | 'seller' | 'admin') => {
        setLoading(true)
        setError('')

        try {
            const { error: updateError } = await supabase
                .from('users')
                .update({ role: newRole })
                .eq('id', userId)

            if (updateError) throw updateError

            onRoleUpdate?.()
        } catch (err: any) {
            setError(err.message || 'Failed to update user role')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">User Role Management</h3>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded mb-4">
                    {error}
                </div>
            )}

            <div className="space-y-3">
                <p className="text-sm text-gray-600">
                    Current Role: <span className="font-medium capitalize">{currentRole}</span>
                </p>

                <div className="flex space-x-3">
                    <button
                        onClick={() => updateUserRole('buyer')}
                        disabled={loading || currentRole === 'buyer'}
                        className={`px-3 py-2 text-sm rounded ${currentRole === 'buyer'
                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                            }`}
                    >
                        Set as Buyer
                    </button>

                    <button
                        onClick={() => updateUserRole('seller')}
                        disabled={loading || currentRole === 'seller'}
                        className={`px-3 py-2 text-sm rounded ${currentRole === 'seller'
                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                : 'bg-green-50 text-green-700 hover:bg-green-100'
                            }`}
                    >
                        Upgrade to Seller
                    </button>

                    <button
                        onClick={() => updateUserRole('admin')}
                        disabled={loading || currentRole === 'admin'}
                        className={`px-3 py-2 text-sm rounded ${currentRole === 'admin'
                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                            }`}
                    >
                        Set as Admin
                    </button>
                </div>

                {loading && (
                    <p className="text-sm text-gray-500">Updating role...</p>
                )}
            </div>

            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800">
                <strong>Note:</strong> Role changes take effect immediately. Users will need to refresh their browser to see updated dashboard access.
            </div>
        </div>
    )
}