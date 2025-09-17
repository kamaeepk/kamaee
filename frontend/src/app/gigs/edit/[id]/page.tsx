'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import CreateGigForm from '@/components/CreateGigForm'
import { ArrowLeft, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { apiClient } from '@/lib/api-client'

interface Gig {
    id: string
    title: string
    description: string
    price: number
    delivery_days: number
    category: string
    images: string[]
    status: string
}

export default function EditGigPage() {
    const router = useRouter()
    const params = useParams()
    const gigId = params.id as string

    const [gig, setGig] = useState<Gig | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const fetchGig = async () => {
            try {
                setLoading(true)
                const gigData = await apiClient.getGig(gigId) as Gig
                setGig(gigData)
            } catch (err) {
                console.error('Error fetching gig:', err)
                setError('Failed to load gig data')
            } finally {
                setLoading(false)
            }
        }

        if (gigId) {
            fetchGig()
        }
    }, [gigId])

    const handleSuccess = () => {
        // Redirect to seller dashboard after successful update
        router.push('/dashboard/seller?updated=true')
    }

    const handleCancel = () => {
        router.push('/dashboard/seller')
    }

    if (loading) {
        return (
            <ProtectedRoute allowedRoles={['seller']}>
                <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
                    <div className="text-center">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
                        <p className="text-gray-600">Loading gig data...</p>
                    </div>
                </div>
            </ProtectedRoute>
        )
    }

    if (error || !gig) {
        return (
            <ProtectedRoute allowedRoles={['seller']}>
                <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
                    <div className="text-center">
                        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                            <h2 className="text-lg font-semibold text-red-800 mb-2">Error Loading Gig</h2>
                            <p className="text-red-600 mb-4">{error || 'Gig not found'}</p>
                            <Link
                                href="/dashboard/seller"
                                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                Back to Dashboard
                            </Link>
                        </div>
                    </div>
                </div>
            </ProtectedRoute>
        )
    }

    return (
        <ProtectedRoute allowedRoles={['seller']}>
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 px-4">
                <div className="max-w-4xl mx-auto">
                    {/* Header */}
                    <div className="mb-8">
                        <Link
                            href="/dashboard/seller"
                            className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-4 transition-colors"
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Dashboard
                        </Link>
                        <h1 className="text-3xl font-bold text-gray-900">Edit Gig</h1>
                        <p className="text-gray-600 mt-2">
                            Update your gig details to better showcase your services.
                        </p>
                    </div>

                    {/* Form */}
                    <CreateGigForm
                        initialData={gig}
                        onSuccess={handleSuccess}
                        onCancel={handleCancel}
                        isEditMode={true}
                    />
                </div>
            </div>
        </ProtectedRoute>
    )
}