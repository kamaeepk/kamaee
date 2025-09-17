'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import CreateGigForm from '@/components/CreateGigForm'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function CreateGigPage() {
    const router = useRouter()

    const handleSuccess = () => {
        // Redirect to seller dashboard after successful creation
        router.push('/dashboard/seller?created=true')
    }

    const handleCancel = () => {
        router.push('/dashboard/seller')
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
                        <h1 className="text-3xl font-bold text-gray-900">Create New Gig</h1>
                        <p className="text-gray-600 mt-2">
                            Share your skills with the world. Create a professional gig listing that showcases your expertise.
                        </p>
                    </div>

                    {/* Form */}
                    <CreateGigForm
                        onSuccess={handleSuccess}
                        onCancel={handleCancel}
                    />
                </div>
            </div>
        </ProtectedRoute>
    )
}