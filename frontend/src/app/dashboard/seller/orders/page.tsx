'use client'

import { useState, useEffect, useCallback, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { useAuth } from '@/lib/auth-provider'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import DashboardLayout from '@/components/DashboardLayout'
import { apiClient } from '@/lib/api-client'
import Image from 'next/image'
import Link from 'next/link'
import {
    Clock,
    Star,
    Package,
    CheckCircle,
    AlertCircle,
    XCircle,
    MessageCircle,
    Calendar,
    DollarSign,
    Eye,
    Filter,
    Download
} from 'lucide-react'

interface Order {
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

function SellerOrdersContent() {
    const { user } = useAuth()
    const searchParams = useSearchParams()
    const [orders, setOrders] = useState<Order[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [selectedStatus, setSelectedStatus] = useState<string>('all')

    const fetchOrders = useCallback(async () => {
        try {
            setLoading(true)
            setError('')

            const data = await apiClient.getMyOrders() as Order[]
            // Filter orders where user is the seller
            const sellerOrders = data.filter(order => order.seller_id === user?.id)
            setOrders(sellerOrders)
        } catch (err: any) {
            console.error('Error fetching orders:', err)
            setError(err.message || 'Failed to load orders')
        } finally {
            setLoading(false)
        }
    }, [user?.id])

    useEffect(() => {
        if (user) {
            fetchOrders()
        }
    }, [user, fetchOrders])

    const handleStatusChange = async (orderId: string, newStatus: string) => {
        try {
            await apiClient.updateOrderStatus(orderId, newStatus)
            await fetchOrders() // Refresh the list
        } catch (err: any) {
            console.error('Error updating order status:', err)
            alert(err.message || 'Failed to update order status')
        }
    }

    const filteredOrders = orders.filter(order => {
        if (selectedStatus === 'all') return true
        return order.status === selectedStatus
    })

    const getStatusCounts = () => {
        return {
            all: orders.length,
            pending: orders.filter(o => o.status === 'pending').length,
            accepted: orders.filter(o => o.status === 'accepted').length,
            in_progress: orders.filter(o => o.status === 'in_progress').length,
            delivered: orders.filter(o => o.status === 'delivered').length,
            completed: orders.filter(o => o.status === 'completed').length,
            revision_requested: orders.filter(o => o.status === 'revision_requested').length,
            cancelled: orders.filter(o => o.status === 'cancelled').length,
        }
    }

    const statusCounts = getStatusCounts()

    if (loading) {
        return (
            <DashboardLayout title="Seller Orders">
                <div className="max-w-6xl mx-auto px-4 py-8">
                    <div className="animate-pulse">
                        <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="h-64 bg-gray-200 rounded-xl"></div>
                            ))}
                        </div>
                    </div>
                </div>
            </DashboardLayout>
        )
    }

    return (
        <DashboardLayout title="My Orders">
            <div className="max-w-6xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">
                        Order Management
                    </h1>
                    <p className="text-gray-600">
                        Manage and track all your order requests
                    </p>
                </div>

                {/* Stats Overview */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    <div className="bg-white rounded-lg shadow p-4">
                        <div className="flex items-center">
                            <Package className="h-8 w-8 text-blue-600" />
                            <div className="ml-3">
                                <p className="text-sm font-medium text-gray-500">Total Orders</p>
                                <p className="text-2xl font-bold text-gray-900">{statusCounts.all}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow p-4">
                        <div className="flex items-center">
                            <Clock className="h-8 w-8 text-yellow-600" />
                            <div className="ml-3">
                                <p className="text-sm font-medium text-gray-500">Pending</p>
                                <p className="text-2xl font-bold text-gray-900">{statusCounts.pending}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow p-4">
                        <div className="flex items-center">
                            <Package className="h-8 w-8 text-purple-600" />
                            <div className="ml-3">
                                <p className="text-sm font-medium text-gray-500">In Progress</p>
                                <p className="text-2xl font-bold text-gray-900">{statusCounts.in_progress}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow p-4">
                        <div className="flex items-center">
                            <CheckCircle className="h-8 w-8 text-green-600" />
                            <div className="ml-3">
                                <p className="text-sm font-medium text-gray-500">Completed</p>
                                <p className="text-2xl font-bold text-gray-900">{statusCounts.completed}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filter Tabs */}
                <div className="mb-6">
                    <div className="border-b border-gray-200">
                        <nav className="-mb-px flex space-x-8 overflow-x-auto">
                            {[
                                { key: 'all', label: 'All Orders', count: statusCounts.all },
                                { key: 'pending', label: 'Pending', count: statusCounts.pending },
                                { key: 'accepted', label: 'Accepted', count: statusCounts.accepted },
                                { key: 'in_progress', label: 'In Progress', count: statusCounts.in_progress },
                                { key: 'delivered', label: 'Delivered', count: statusCounts.delivered },
                                { key: 'completed', label: 'Completed', count: statusCounts.completed },
                                { key: 'revision_requested', label: 'Revisions', count: statusCounts.revision_requested },
                                { key: 'cancelled', label: 'Cancelled', count: statusCounts.cancelled }
                            ].map((tab) => (
                                <button
                                    key={tab.key}
                                    onClick={() => setSelectedStatus(tab.key)}
                                    className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${selectedStatus === tab.key
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                >
                                    {tab.label} ({tab.count})
                                </button>
                            ))}
                        </nav>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                        <p className="text-red-600">{error}</p>
                    </div>
                )}

                {filteredOrders.length === 0 ? (
                    <div className="text-center py-12">
                        <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
                        <p className="text-gray-600 mb-6">
                            {selectedStatus === 'all'
                                ? "You haven't received any orders yet."
                                : `No orders with status "${selectedStatus.replace('_', ' ')}".`}
                        </p>
                        <Link
                            href="/dashboard/seller"
                            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            Back to Dashboard
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredOrders.map((order) => (
                            <SellerOrderCard
                                key={order.id}
                                order={order}
                                onStatusChange={handleStatusChange}
                            />
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    )
}

function SellerOrderCard({
    order,
    onStatusChange,
}: {
    order: Order
    onStatusChange: (orderId: string, status: string) => void
}) {
    const StatusIcon = statusIcons[order.status as keyof typeof statusIcons] || Clock

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between">
                {/* Order Info */}
                <div className="flex-1">
                    <div className="flex items-start space-x-4">
                        {/* Gig Image */}
                        <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                            {order.gig.images && order.gig.images.length > 0 ? (
                                <Image
                                    src={order.gig.images[0]}
                                    alt={order.gig.title}
                                    fill
                                    className="object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                    <Package className="w-8 h-8 text-gray-400" />
                                </div>
                            )}
                        </div>

                        {/* Order Details */}
                        <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between">
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">
                                        {order.gig.title}
                                    </h3>
                                    <p className="text-sm text-gray-600 mb-2">
                                        Order #{order.id.slice(-8)}
                                    </p>
                                    <div className="flex items-center text-sm text-gray-600 mb-2">
                                        <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center mr-2">
                                            <span className="text-xs font-medium">
                                                {order.buyer.name[0].toUpperCase()}
                                            </span>
                                        </div>
                                        <span>Buyer: {order.buyer.name}</span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusColors[order.status as keyof typeof statusColors]}`}>
                                        <StatusIcon className="w-3 h-3 mr-1" />
                                        {order.status.replace('_', ' ')}
                                    </span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mt-4">
                                <div className="flex items-center">
                                    <DollarSign className="w-4 h-4 mr-1" />
                                    <span className="font-semibold text-gray-900">${order.total_price}</span>
                                </div>
                                <div className="flex items-center">
                                    <Calendar className="w-4 h-4 mr-1" />
                                    <span>{new Date(order.created_at).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-4 lg:mt-0 lg:ml-6 flex flex-col space-y-2 min-w-[200px]">
                    {order.status === 'pending' && (
                        <div className="space-y-2">
                            <button
                                onClick={() => onStatusChange(order.id, 'accepted')}
                                className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                            >
                                Accept Order
                            </button>
                            <button
                                onClick={() => onStatusChange(order.id, 'cancelled')}
                                className="w-full px-4 py-2 border border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-colors text-sm"
                            >
                                Decline Order
                            </button>
                        </div>
                    )}

                    {order.status === 'accepted' && (
                        <button
                            onClick={() => onStatusChange(order.id, 'in_progress')}
                            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                        >
                            Start Working
                        </button>
                    )}

                    {order.status === 'in_progress' && (
                        <button
                            onClick={() => onStatusChange(order.id, 'delivered')}
                            className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                        >
                            Mark as Delivered
                        </button>
                    )}

                    {order.status === 'revision_requested' && (
                        <button
                            onClick={() => onStatusChange(order.id, 'delivered')}
                            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                        >
                            Submit Revision
                        </button>
                    )}

                    {/* Always available actions */}
                    <div className="flex space-x-2">
                        <Link
                            href={`/dashboard/seller/orders/${order.id}`}
                            className="flex-1 px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm text-center"
                        >
                            <Eye className="w-4 h-4 inline mr-1" />
                            View
                        </Link>
                        <button className="flex-1 px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm">
                            <MessageCircle className="w-4 h-4 inline mr-1" />
                            Message
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default function SellerOrders() {
    return (
        <ProtectedRoute allowedRoles={['seller']}>
            <Suspense fallback={<div>Loading...</div>}>
                <SellerOrdersContent />
            </Suspense>
        </ProtectedRoute>
    )
}