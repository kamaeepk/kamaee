'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import AdminLayout from '@/components/admin/AdminLayout'
import { apiClient } from '@/lib/api-client'
import {
    ArrowLeft,
    CheckCircle,
    Calendar,
    DollarSign,
    User,
    Package,
    Clock
} from 'lucide-react'

interface OrderDetail {
    id: string
    price: number
    status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
    created_at: string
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
        role: string
        created_at: string
    }
    seller: {
        id: string
        name: string
        email: string
        role: string
        created_at: string
    }
}

export default function AdminOrderDetail() {
    const params = useParams()
    const router = useRouter()
    const [order, setOrder] = useState<OrderDetail | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [actionLoading, setActionLoading] = useState(false)

    const orderId = params.id as string

    useEffect(() => {
        if (orderId) {
            fetchOrder()
        }
    }, [orderId])

    const fetchOrder = async () => {
        try {
            setLoading(true)
            setError('')
            // Use the regular order endpoint (admins can access all orders)
            const data = await apiClient.getOrder(orderId) as OrderDetail
            setOrder(data)
        } catch (err: any) {
            console.error('Error fetching order:', err)
            setError(err.message || 'Failed to load order details')
        } finally {
            setLoading(false)
        }
    }

    const handleResolveOrder = async () => {
        if (!order) return

        try {
            setActionLoading(true)
            await apiClient.resolveOrder(order.id)
            await fetchOrder() // Refresh the order data
        } catch (err: any) {
            console.error('Error resolving order:', err)
            alert(err.message || 'Failed to resolve order')
        } finally {
            setActionLoading(false)
        }
    }

    const getStatusBadgeColor = (status: string) => {
        switch (status) {
            case 'completed': return 'bg-green-100 text-green-800'
            case 'in_progress': return 'bg-blue-100 text-blue-800'
            case 'pending': return 'bg-yellow-100 text-yellow-800'
            case 'cancelled': return 'bg-red-100 text-red-800'
            default: return 'bg-gray-100 text-gray-800'
        }
    }

    if (loading) {
        return (
            <AdminLayout title="Order Details">
                <div className="animate-pulse space-y-4">
                    <div className="h-8 bg-gray-200 rounded w-1/4"></div>
                    <div className="h-64 bg-gray-200 rounded"></div>
                </div>
            </AdminLayout>
        )
    }

    if (error) {
        return (
            <AdminLayout title="Order Details">
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                    <div className="text-red-800">{error}</div>
                    <div className="mt-4 space-x-2">
                        <button
                            onClick={fetchOrder}
                            className="text-red-600 hover:text-red-500 font-medium"
                        >
                            Try again
                        </button>
                        <Link
                            href="/admin/orders"
                            className="text-gray-600 hover:text-gray-500 font-medium"
                        >
                            Go back
                        </Link>
                    </div>
                </div>
            </AdminLayout>
        )
    }

    if (!order) {
        return (
            <AdminLayout title="Order Details">
                <div className="text-center py-12">
                    <div className="text-gray-500">Order not found</div>
                    <Link
                        href="/admin/orders"
                        className="mt-2 text-blue-600 hover:text-blue-500 font-medium"
                    >
                        Go back
                    </Link>
                </div>
            </AdminLayout>
        )
    }

    return (
        <AdminLayout title={`Order #${order.id.slice(-8)}`}>
            <div className="space-y-6">
                {/* Back Button */}
                <Link
                    href="/admin/orders"
                    className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
                >
                    <ArrowLeft className="h-4 w-4 mr-1" />
                    Back to Orders
                </Link>

                {/* Order Header */}
                <div className="bg-white shadow rounded-lg p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">
                                Order #{order.id.slice(-8)}
                            </h1>
                            <div className="flex items-center mt-2 space-x-4">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium ${getStatusBadgeColor(order.status)}`}>
                                    {order.status.replace('_', ' ')}
                                </span>
                                <span className="text-sm text-gray-500">
                                    Created {new Date(order.created_at).toLocaleDateString()}
                                </span>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-2xl font-bold text-gray-900">${order.price}</div>
                            {order.status !== 'completed' && order.status !== 'cancelled' && (
                                <button
                                    onClick={handleResolveOrder}
                                    disabled={actionLoading}
                                    className="mt-2 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200 disabled:opacity-50"
                                >
                                    <CheckCircle className="h-4 w-4 mr-2" />
                                    {actionLoading ? 'Processing...' : 'Mark Complete'}
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Order Details Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Gig Information */}
                    <div className="lg:col-span-2 bg-white shadow rounded-lg p-6">
                        <h2 className="text-lg font-medium text-gray-900 mb-4">Gig Details</h2>
                        <div className="space-y-4">
                            <div>
                                <h3 className="font-medium text-gray-900">{order.gig.title}</h3>
                                <p className="text-sm text-gray-600 mt-1">{order.gig.description}</p>
                            </div>

                            {order.gig.images && order.gig.images.length > 0 && (
                                <div>
                                    <h4 className="text-sm font-medium text-gray-700 mb-2">Gig Images</h4>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                        {order.gig.images.slice(0, 6).map((image, index) => (
                                            <img
                                                key={index}
                                                src={image}
                                                alt={`Gig image ${index + 1}`}
                                                className="w-full h-24 object-cover rounded-lg"
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
                                <div className="flex items-center text-sm text-gray-600">
                                    <DollarSign className="h-4 w-4 mr-2" />
                                    Price: ${order.gig.price}
                                </div>
                                <div className="flex items-center text-sm text-gray-600">
                                    <Clock className="h-4 w-4 mr-2" />
                                    Delivery: {order.gig.delivery_days} days
                                </div>
                                <div className="flex items-center text-sm text-gray-600">
                                    <Package className="h-4 w-4 mr-2" />
                                    Category: {order.gig.category}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Users Information */}
                    <div className="space-y-6">
                        {/* Buyer Info */}
                        <div className="bg-white shadow rounded-lg p-6">
                            <h2 className="text-lg font-medium text-gray-900 mb-4">Buyer</h2>
                            <div className="space-y-3">
                                <div>
                                    <div className="font-medium text-gray-900">{order.buyer.name}</div>
                                    <div className="text-sm text-gray-600">{order.buyer.email}</div>
                                </div>
                                <div className="flex items-center text-sm text-gray-500">
                                    <User className="h-4 w-4 mr-2" />
                                    {order.buyer.role}
                                </div>
                                <div className="flex items-center text-sm text-gray-500">
                                    <Calendar className="h-4 w-4 mr-2" />
                                    Joined {new Date(order.buyer.created_at).toLocaleDateString()}
                                </div>
                            </div>
                        </div>

                        {/* Seller Info */}
                        <div className="bg-white shadow rounded-lg p-6">
                            <h2 className="text-lg font-medium text-gray-900 mb-4">Seller</h2>
                            <div className="space-y-3">
                                <div>
                                    <div className="font-medium text-gray-900">{order.seller.name}</div>
                                    <div className="text-sm text-gray-600">{order.seller.email}</div>
                                </div>
                                <div className="flex items-center text-sm text-gray-500">
                                    <User className="h-4 w-4 mr-2" />
                                    {order.seller.role}
                                </div>
                                <div className="flex items-center text-sm text-gray-500">
                                    <Calendar className="h-4 w-4 mr-2" />
                                    Joined {new Date(order.seller.created_at).toLocaleDateString()}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    )
}