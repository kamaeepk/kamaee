'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/lib/auth-provider'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { apiClient } from '@/lib/api-client'
import Image from 'next/image'
import {
    ArrowLeft,
    CheckCircle,
    Calendar,
    DollarSign,
    User,
    Package,
    Clock,
    Star,
    MessageCircle,
    Download,
    AlertCircle,
    XCircle
} from 'lucide-react'

interface OrderDetail {
    id: string
    gig_id: string
    buyer_id: string
    seller_id: string
    total_price: number
    status: string
    created_at: string
    updated_at: string
    gig: {
        id: string
        title: string
        description: string
        price: number
        delivery_days: number
        category: string
        images: string[]
    }
    buyer: {
        id: string
        name: string
        email: string
    }
    seller: {
        id: string
        name: string
        email: string
    }
}

const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    accepted: 'bg-blue-100 text-blue-800 border-blue-200',
    in_progress: 'bg-purple-100 text-purple-800 border-purple-200',
    delivered: 'bg-green-100 text-green-800 border-green-200',
    completed: 'bg-green-100 text-green-800 border-green-200',
    cancelled: 'bg-red-100 text-red-800 border-red-200',
    revision_requested: 'bg-orange-100 text-orange-800 border-orange-200'
}

const statusIcons = {
    pending: Clock,
    accepted: CheckCircle,
    in_progress: Package,
    delivered: CheckCircle,
    completed: CheckCircle,
    cancelled: XCircle,
    revision_requested: AlertCircle
}

export default function OrderDetail() {
    const params = useParams()
    const router = useRouter()
    const { user } = useAuth()
    const [order, setOrder] = useState<OrderDetail | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [updating, setUpdating] = useState(false)

    const orderId = params.id as string

    const fetchOrderDetail = useCallback(async () => {
        try {
            setLoading(true)
            setError('')
            const data = await apiClient.getOrder(orderId) as OrderDetail
            setOrder(data)
        } catch (err: any) {
            console.error('Error fetching order:', err)
            setError(err.message || 'Failed to load order details')
        } finally {
            setLoading(false)
        }
    }, [orderId])

    useEffect(() => {
        if (orderId) {
            fetchOrderDetail()
        }
    }, [orderId, fetchOrderDetail])

    const handleStatusUpdate = async (newStatus: string) => {
        if (!order) return

        try {
            setUpdating(true)
            await apiClient.updateOrderStatus(orderId, newStatus)
            await fetchOrderDetail() // Refresh the order data
        } catch (err: any) {
            console.error('Error updating order status:', err)
            alert(err.message || 'Failed to update order status')
        } finally {
            setUpdating(false)
        }
    }

    if (loading) {
        return (
            <ProtectedRoute allowedRoles={['buyer', 'seller']}>
                <div className="min-h-screen bg-gray-50">
                    <div className="max-w-4xl mx-auto px-4 py-8">
                        <div className="animate-pulse">
                            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
                            <div className="bg-white rounded-lg shadow-sm p-6">
                                <div className="space-y-4">
                                    <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                                    <div className="h-32 bg-gray-200 rounded"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </ProtectedRoute>
        )
    }

    if (error || !order) {
        return (
            <ProtectedRoute allowedRoles={['buyer', 'seller']}>
                <div className="min-h-screen bg-gray-50">
                    <div className="max-w-4xl mx-auto px-4 py-8">
                        <div className="text-center py-12">
                            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">
                                {error || 'Order not found'}
                            </h3>
                            <p className="text-gray-600 mb-6">
                                The order you&apos;re looking for doesn&apos;t exist or you don&apos;t have permission to view it.
                            </p>
                            <Link
                                href="/dashboard"
                                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Dashboard
                            </Link>
                        </div>
                    </div>
                </div>
            </ProtectedRoute>
        )
    }

    // Check if user has permission to view this order
    const isAuthorized = user?.id === order.buyer_id || user?.id === order.seller_id
    if (!isAuthorized) {
        return (
            <ProtectedRoute allowedRoles={['buyer', 'seller']}>
                <div className="min-h-screen bg-gray-50">
                    <div className="max-w-4xl mx-auto px-4 py-8">
                        <div className="text-center py-12">
                            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">Access Denied</h3>
                            <p className="text-gray-600 mb-6">
                                You don&apos;t have permission to view this order.
                            </p>
                            <Link
                                href="/dashboard"
                                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Dashboard
                            </Link>
                        </div>
                    </div>
                </div>
            </ProtectedRoute>
        )
    }

    const StatusIcon = statusIcons[order.status as keyof typeof statusIcons] || Clock
    const userRole = user?.id === order.buyer_id ? 'buyer' : 'seller'

    return (
        <ProtectedRoute allowedRoles={['buyer', 'seller']}>
            <div className="min-h-screen bg-gray-50">
                <div className="max-w-4xl mx-auto px-4 py-8">
                    {/* Header */}
                    <div className="mb-6">
                        <Link
                            href={userRole === 'buyer' ? '/dashboard/buyer' : '/dashboard/seller'}
                            className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4"
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Dashboard
                        </Link>
                        <h1 className="text-2xl font-bold text-gray-900">Order Details</h1>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Main Content */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Order Info */}
                            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-lg font-semibold text-gray-900">Order Information</h2>
                                    <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${statusColors[order.status as keyof typeof statusColors]}`}>
                                        <StatusIcon className="w-4 h-4 mr-2" />
                                        {order.status.charAt(0).toUpperCase() + order.status.slice(1).replace('_', ' ')}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="font-medium text-gray-500">Order ID:</span>
                                        <p className="text-gray-900">{order.id}</p>
                                    </div>
                                    <div>
                                        <span className="font-medium text-gray-500">Total Price:</span>
                                        <p className="text-gray-900">${order.total_price}</p>
                                    </div>
                                    <div>
                                        <span className="font-medium text-gray-500">Created:</span>
                                        <p className="text-gray-900">{new Date(order.created_at).toLocaleDateString()}</p>
                                    </div>
                                    <div>
                                        <span className="font-medium text-gray-500">Updated:</span>
                                        <p className="text-gray-900">{new Date(order.updated_at).toLocaleDateString()}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Gig Details */}
                            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
                                <h2 className="text-lg font-semibold text-gray-900 mb-4">Service Details</h2>
                                <div className="flex space-x-4">
                                    {order.gig.images && order.gig.images.length > 0 ? (
                                        <div className="flex-shrink-0">
                                            <Image
                                                src={order.gig.images[0]}
                                                alt={order.gig.title}
                                                width={120}
                                                height={80}
                                                className="rounded-lg object-cover"
                                            />
                                        </div>
                                    ) : (
                                        <div className="flex-shrink-0 w-30 h-20 bg-gray-100 rounded-lg flex items-center justify-center">
                                            <Package className="w-6 h-6 text-gray-400" />
                                        </div>
                                    )}
                                    <div className="flex-1">
                                        <h3 className="font-medium text-gray-900 mb-2">{order.gig.title}</h3>
                                        <p className="text-gray-600 text-sm mb-2">{order.gig.description}</p>
                                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                                            <span>Category: {order.gig.category}</span>
                                            <span>Delivery: {order.gig.delivery_days} days</span>
                                            <span>Price: ${order.gig.price}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Order Actions */}
                            {userRole === 'seller' && (
                                <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
                                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Actions</h2>
                                    <div className="flex flex-wrap gap-3">
                                        {order.status === 'pending' && (
                                            <>
                                                <button
                                                    onClick={() => handleStatusUpdate('accepted')}
                                                    disabled={updating}
                                                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                                                >
                                                    Accept Order
                                                </button>
                                                <button
                                                    onClick={() => handleStatusUpdate('cancelled')}
                                                    disabled={updating}
                                                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
                                                >
                                                    Decline Order
                                                </button>
                                            </>
                                        )}
                                        {order.status === 'accepted' && (
                                            <button
                                                onClick={() => handleStatusUpdate('in_progress')}
                                                disabled={updating}
                                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                                            >
                                                Start Work
                                            </button>
                                        )}
                                        {order.status === 'in_progress' && (
                                            <button
                                                onClick={() => handleStatusUpdate('delivered')}
                                                disabled={updating}
                                                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
                                            >
                                                Mark as Delivered
                                            </button>
                                        )}
                                    </div>
                                </div>
                            )}

                            {userRole === 'buyer' && order.status === 'delivered' && (
                                <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
                                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Actions</h2>
                                    <div className="flex flex-wrap gap-3">
                                        <button
                                            onClick={() => handleStatusUpdate('completed')}
                                            disabled={updating}
                                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                                        >
                                            Accept Delivery
                                        </button>
                                        <button
                                            onClick={() => handleStatusUpdate('revision_requested')}
                                            disabled={updating}
                                            className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 transition-colors"
                                        >
                                            Request Revision
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Participants */}
                            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Participants</h3>
                                <div className="space-y-4">
                                    <div>
                                        <h4 className="font-medium text-gray-900 mb-1">Buyer</h4>
                                        <p className="text-gray-600">{order.buyer.name}</p>
                                        <p className="text-sm text-gray-500">{order.buyer.email}</p>
                                    </div>
                                    <div>
                                        <h4 className="font-medium text-gray-900 mb-1">Seller</h4>
                                        <p className="text-gray-600">{order.seller.name}</p>
                                        <p className="text-sm text-gray-500">{order.seller.email}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Quick Actions */}
                            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                                <div className="space-y-3">
                                    <Link
                                        href={`/dashboard/${userRole}/messages`}
                                        className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                    >
                                        <MessageCircle className="w-4 h-4 mr-2" />
                                        Send Message
                                    </Link>
                                    <Link
                                        href={`/gig/${order.gig.id}`}
                                        className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                    >
                                        <Package className="w-4 h-4 mr-2" />
                                        View Service
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </ProtectedRoute>
    )
}