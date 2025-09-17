'use client'

import { Suspense } from 'react'
import { useAuth } from '@/lib/auth-provider'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import DashboardLayout from '@/components/DashboardLayout'
import SellerGigsList from '@/components/SellerGigsList'
import { Package, DollarSign, Star, TrendingUp, Plus } from 'lucide-react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState, useCallback } from 'react'
import { apiClient } from '@/lib/api-client'

function SellerDashboardContent() {
    const { user } = useAuth()
    const router = useRouter()
    const searchParams = useSearchParams()
    const [showSuccessMessage, setShowSuccessMessage] = useState(false)
    const [gigs, setGigs] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    const fetchGigs = useCallback(async () => {
        try {
            setLoading(true)
            const data = await apiClient.getMyGigs()
            setGigs(Array.isArray(data) ? data : [])
        } catch (error) {
            console.error('Error fetching gigs:', error)
            setGigs([])
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        if (user) {
            fetchGigs()
        }
    }, [user, fetchGigs])

    useEffect(() => {
        // Show success message if gig was just created
        if (searchParams.get('created') === 'true') {
            setShowSuccessMessage(true)
            // Remove the query param and hide message after 5 seconds
            setTimeout(() => {
                setShowSuccessMessage(false)
                const url = new URL(window.location.href)
                url.searchParams.delete('created')
                router.replace(url.pathname)
            }, 5000)
        }
    }, [searchParams, router])

    const handleEditGig = (gigId: string) => {
        router.push(`/gigs/edit/${gigId}`)
    }

    return (
        <DashboardLayout title="Seller Dashboard">
            <div className="max-w-6xl mx-auto px-4 py-8">
                {/* Success Message */}
                {showSuccessMessage && (
                    <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center">
                        <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        Gig created successfully! It&apos;s now pending admin approval.
                    </div>
                )}

                {/* Welcome Section */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">
                        Welcome back, {user?.name}!
                    </h1>
                    <p className="text-gray-600">
                        Here&apos;s an overview of your seller activity and performance.
                    </p>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <Package className="h-8 w-8 text-blue-600" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-500">Total Gigs</p>
                                <p className="text-2xl font-bold text-gray-900">{loading ? '...' : gigs.length}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <DollarSign className="h-8 w-8 text-green-600" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-500">Total Earnings</p>
                                <p className="text-2xl font-bold text-gray-900">$2,450</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <Star className="h-8 w-8 text-yellow-600" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-500">Average Rating</p>
                                <p className="text-2xl font-bold text-gray-900">4.8</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <TrendingUp className="h-8 w-8 text-purple-600" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-500">Active Orders</p>
                                <p className="text-2xl font-bold text-gray-900">8</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="mb-8">
                    <div className="bg-white rounded-lg shadow p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <Link
                                href="/gigs/create"
                                className="flex items-center justify-center px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                            >
                                <Plus className="h-5 w-5 mr-2" />
                                Create New Gig
                            </Link>
                            <Link
                                href="/dashboard/seller/orders"
                                className="flex items-center justify-center px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                <Package className="h-5 w-5 mr-2" />
                                View Orders
                            </Link>
                            <Link
                                href="/dashboard/seller/analytics"
                                className="flex items-center justify-center px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                <TrendingUp className="h-5 w-5 mr-2" />
                                View Analytics
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Gigs List */}
                <div>
                    <SellerGigsList onEdit={handleEditGig} />
                </div>
            </div>
        </DashboardLayout>
    )
}

export default function SellerDashboard() {
    return (
        <ProtectedRoute allowedRoles={['seller']}>
            <Suspense fallback={<div>Loading...</div>}>
                <SellerDashboardContent />
            </Suspense>
        </ProtectedRoute>
    )
}