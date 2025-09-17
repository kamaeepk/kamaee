'use client'

import { useState, useEffect, Suspense } from 'react'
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
    Eye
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
    pending: 'bg-yellow-100 text-yellow-800',
    accepted: 'bg-blue-100 text-blue-800',
    in_progress: 'bg-purple-100 text-purple-800',
    delivered: 'bg-green-100 text-green-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
    revision_requested: 'bg-orange-100 text-orange-800'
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

function BuyerDashboardContent() {
    const { user } = useAuth()
    const searchParams = useSearchParams()
    const [orders, setOrders] = useState<Order[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [selectedStatus, setSelectedStatus] = useState<string>('all')

    // Check if we came from a successful order
    const newOrderId = searchParams.get('order')

    useEffect(() => {
        if (user) {
            fetchOrders()
        }
    }, [user])

    const fetchOrders = async () => {
        try {
            setLoading(true)
            setError('')

            const data = await apiClient.getMyOrders() as Order[]
            setOrders(data)
        } catch (err: any) {
            console.error('Error fetching orders:', err)
            setError(err.message || 'Failed to load orders')
        } finally {
            setLoading(false)
        }
    }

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

    // Determine user's role in each order based on their relationship to the order
    const buyerOrders = filteredOrders.filter(order => order.buyer_id === user?.id)
    const sellerOrders = filteredOrders.filter(order => order.seller_id === user?.id)

    if (loading) {
        return (
            <DashboardLayout title="Buyer Dashboard">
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
        <DashboardLayout title="Buyer Dashboard">
            <div className="max-w-6xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">
                        Welcome back, {user?.name}!
                    </h1>
                    <p className="text-gray-600">
                        Here&apos;s an overview of your orders and activity.
                    </p>
                </div>

                {/* Success Message for New Order */}
                {newOrderId && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                        <div className="flex items-center">
                            <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                            <div>
                                <h3 className="font-medium text-green-800">Order Created Successfully!</h3>
                                <p className="text-green-600 text-sm">
                                    Your order has been placed and the seller will be notified.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Filter Tabs */}
                <div className="mb-6">
                    <div className="border-b border-gray-200">
                        <nav className="-mb-px flex space-x-8">
                            {[
                                { key: 'all', label: 'All Orders', count: orders.length },
                                { key: 'pending', label: 'Pending', count: orders.filter(o => o.status === 'pending').length },
                                { key: 'in_progress', label: 'In Progress', count: orders.filter(o => o.status === 'in_progress').length },
                                { key: 'delivered', label: 'Delivered', count: orders.filter(o => o.status === 'delivered').length },
                                { key: 'completed', label: 'Completed', count: orders.filter(o => o.status === 'completed').length }
                            ].map((tab) => (
                                <button
                                    key={tab.key}
                                    onClick={() => setSelectedStatus(tab.key)}
                                    className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${selectedStatus === tab.key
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
                                ? "You haven't placed any orders yet."
                                : `No orders with status "${selectedStatus}".`}
                        </p>
                        <Link
                            href="/"
                            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            Browse Services
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {/* As Buyer */}
                        {buyerOrders.length > 0 && (
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                                    Orders I Placed ({buyerOrders.length})
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {buyerOrders.map((order) => (
                                        <OrderCard
                                            key={order.id}
                                            order={order}
                                            onStatusChange={handleStatusChange}
                                            userRole="buyer"
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* As Seller */}
                        {sellerOrders.length > 0 && (
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                                    Orders for My Services ({sellerOrders.length})
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {sellerOrders.map((order) => (
                                        <OrderCard
                                            key={order.id}
                                            order={order}
                                            onStatusChange={handleStatusChange}
                                            userRole="seller"
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </DashboardLayout>
    )
}

export default function BuyerDashboard() {
    return (
        <ProtectedRoute allowedRoles={['buyer']}>
            <Suspense fallback={<div>Loading...</div>}>
                <BuyerDashboardContent />
            </Suspense>
        </ProtectedRoute>
    )
}

function OrderCard({
    order,
    onStatusChange,
    userRole
}: {
    order: Order
    onStatusChange: (orderId: string, status: string) => void
    userRole: 'buyer' | 'seller'
}) {
    const StatusIcon = statusIcons[order.status as keyof typeof statusIcons] || Clock

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Gig Image */}
            <div className="relative h-48">
                {order.gig.images && order.gig.images.length > 0 ? (
                    <Image
                        src={order.gig.images[0]}
                        alt={order.gig.title}
                        fill
                        className="object-cover"
                    />
                ) : (
                    <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                        <Package className="w-12 h-12 text-gray-400" />
                    </div>
                )}

                {/* Status Badge */}
                <div className="absolute top-3 right-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[order.status as keyof typeof statusColors] || 'bg-gray-100 text-gray-800'
                        }`}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {order.status.replace('_', ' ')}
                    </span>
                </div>
            </div>

            <div className="p-5">
                {/* Gig Title */}
                <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                    {order.gig.title}
                </h3>

                {/* Other Party Info */}
                <div className="flex items-center text-sm text-gray-600 mb-3">
                    <div className="flex items-center">
                        <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center mr-2">
                            <span className="text-xs font-medium">
                                {userRole === 'buyer'
                                    ? order.seller.name[0].toUpperCase()
                                    : order.buyer.name[0].toUpperCase()
                                }
                            </span>
                        </div>
                        <span>
                            {userRole === 'buyer'
                                ? `Seller: ${order.seller.name}`
                                : `Buyer: ${order.buyer.name}`
                            }
                        </span>
                    </div>
                </div>

                {/* Order Details */}
                <div className="space-y-2 text-sm text-gray-600 mb-4">
                    <div className="flex items-center justify-between">
                        <span className="flex items-center">
                            <DollarSign className="w-4 h-4 mr-1" />
                            Total Price
                        </span>
                        <span className="font-semibold text-gray-900">${order.total_price}</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="flex items-center">
                            <Calendar className="w-4 h-4 mr-1" />
                            Ordered
                        </span>
                        <span>{new Date(order.created_at).toLocaleDateString()}</span>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2">
                    <Link
                        href={`/order/${order.id}`}
                        className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                    >
                        <Eye className="w-4 h-4 mr-2" />
                        View Details
                    </Link>

                    {userRole === 'seller' && order.status === 'pending' && (
                        <button
                            onClick={() => onStatusChange(order.id, 'accepted')}
                            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                        >
                            Accept Order
                        </button>
                    )}

                    {userRole === 'seller' && order.status === 'accepted' && (
                        <button
                            onClick={() => onStatusChange(order.id, 'in_progress')}
                            className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm"
                        >
                            Start Work
                        </button>
                    )}

                    {userRole === 'seller' && order.status === 'in_progress' && (
                        <button
                            onClick={() => onStatusChange(order.id, 'delivered')}
                            className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                        >
                            Mark as Delivered
                        </button>
                    )}

                    {userRole === 'buyer' && order.status === 'delivered' && (
                        <div className="space-y-2">
                            <button
                                onClick={() => onStatusChange(order.id, 'completed')}
                                className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                            >
                                Accept Delivery
                            </button>
                            <button
                                onClick={() => onStatusChange(order.id, 'revision_requested')}
                                className="w-full px-4 py-2 border border-orange-300 text-orange-700 rounded-lg hover:bg-orange-50 transition-colors text-sm"
                            >
                                Request Revision
                            </button>
                        </div>
                    )}

                    {(order.status === 'pending' || order.status === 'accepted') && (
                        <button
                            onClick={() => onStatusChange(order.id, 'cancelled')}
                            className="w-full px-4 py-2 border border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-colors text-sm"
                        >
                            Cancel Order
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}