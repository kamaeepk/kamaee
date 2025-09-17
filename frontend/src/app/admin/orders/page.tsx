'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import AdminLayout from '@/components/admin/AdminLayout'
import { apiClient } from '@/lib/api-client'
import {
    Search,
    Filter,
    CheckCircle,
    Eye,
    ChevronLeft,
    ChevronRight,
    DollarSign,
    Calendar,
    User
} from 'lucide-react'

interface Order {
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

export default function AdminOrders() {
    const [orders, setOrders] = useState<Order[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'in_progress' | 'completed' | 'cancelled'>('all')
    const [currentPage, setCurrentPage] = useState(1)
    const [totalOrders, setTotalOrders] = useState(0)
    const [actionLoading, setActionLoading] = useState<string | null>(null)

    const ordersPerPage = 10

    useEffect(() => {
        fetchOrders()
    }, [currentPage, statusFilter])

    const fetchOrders = async () => {
        try {
            setLoading(true)
            setError('')

            const params: any = {
                skip: (currentPage - 1) * ordersPerPage,
                limit: ordersPerPage
            }

            if (statusFilter !== 'all') {
                params.status_filter = statusFilter
            }

            const data = await apiClient.getAllOrders(params) as Order[]
            setOrders(data)
            setTotalOrders(data.length) // This would be better with a total count from API
        } catch (err: any) {
            console.error('Error fetching orders:', err)
            setError(err.message || 'Failed to load orders')
        } finally {
            setLoading(false)
        }
    }

    const handleResolveOrder = async (orderId: string) => {
        try {
            setActionLoading(orderId)
            await apiClient.resolveOrder(orderId)
            await fetchOrders() // Refresh the list
        } catch (err: any) {
            console.error('Error resolving order:', err)
            alert(err.message || 'Failed to resolve order')
        } finally {
            setActionLoading(null)
        }
    }

    const filteredOrders = orders.filter(order =>
        order.gig.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.buyer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.seller.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.id.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const getStatusBadgeColor = (status: string) => {
        switch (status) {
            case 'completed': return 'bg-green-100 text-green-800'
            case 'in_progress': return 'bg-blue-100 text-blue-800'
            case 'pending': return 'bg-yellow-100 text-yellow-800'
            case 'cancelled': return 'bg-red-100 text-red-800'
            default: return 'bg-gray-100 text-gray-800'
        }
    }

    const totalPages = Math.ceil(totalOrders / ordersPerPage)

    if (loading) {
        return (
            <AdminLayout title="Orders Management">
                <div className="animate-pulse space-y-4">
                    <div className="h-10 bg-gray-200 rounded w-1/3"></div>
                    <div className="space-y-3">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="h-24 bg-gray-200 rounded"></div>
                        ))}
                    </div>
                </div>
            </AdminLayout>
        )
    }

    return (
        <AdminLayout title="Orders Management">
            <div className="space-y-6">
                {/* Filters and Search */}
                <div className="bg-white shadow rounded-lg p-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Search Orders
                            </label>
                            <div className="relative">
                                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Search by order ID, gig title, buyer, or seller..."
                                    className="pl-10 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Status
                            </label>
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value as any)}
                                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            >
                                <option value="all">All Status</option>
                                <option value="pending">Pending</option>
                                <option value="in_progress">In Progress</option>
                                <option value="completed">Completed</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Error State */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-md p-4">
                        <div className="text-red-800">{error}</div>
                        <button
                            onClick={fetchOrders}
                            className="mt-2 text-red-600 hover:text-red-500 font-medium"
                        >
                            Try again
                        </button>
                    </div>
                )}

                {/* Orders Grid */}
                <div className="grid grid-cols-1 gap-6">
                    {filteredOrders.map((order) => (
                        <div key={order.id} className="bg-white shadow rounded-lg overflow-hidden">
                            <div className="p-6">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex-1">
                                        <div className="flex items-center space-x-2 mb-2">
                                            <h3 className="text-lg font-medium text-gray-900">
                                                Order #{order.id.slice(-8)}
                                            </h3>
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeColor(order.status)}`}>
                                                {order.status.replace('_', ' ')}
                                            </span>
                                        </div>
                                        <h4 className="text-md font-medium text-gray-800 mb-2">
                                            {order.gig.title}
                                        </h4>
                                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                                            {order.gig.description}
                                        </p>
                                    </div>

                                    <div className="text-right">
                                        <div className="text-lg font-semibold text-gray-900">
                                            ${order.price}
                                        </div>
                                        <div className="text-sm text-gray-500">
                                            {new Date(order.created_at).toLocaleDateString()}
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                    <div className="bg-gray-50 rounded-lg p-3">
                                        <h5 className="text-sm font-medium text-gray-700 mb-1">Buyer</h5>
                                        <div className="text-sm text-gray-900">{order.buyer.name}</div>
                                        <div className="text-xs text-gray-500">{order.buyer.email}</div>
                                    </div>
                                    <div className="bg-gray-50 rounded-lg p-3">
                                        <h5 className="text-sm font-medium text-gray-700 mb-1">Seller</h5>
                                        <div className="text-sm text-gray-900">{order.seller.name}</div>
                                        <div className="text-xs text-gray-500">{order.seller.email}</div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                                        <div className="flex items-center">
                                            <DollarSign className="h-4 w-4 mr-1" />
                                            ${order.gig.price}
                                        </div>
                                        <div className="flex items-center">
                                            <Calendar className="h-4 w-4 mr-1" />
                                            {order.gig.delivery_days} days
                                        </div>
                                        <div className="flex items-center">
                                            <span className="font-medium">Category:</span>
                                            <span className="ml-1">{order.gig.category}</span>
                                        </div>
                                    </div>

                                    <div className="flex space-x-3">
                                        {order.status !== 'completed' && order.status !== 'cancelled' && (
                                            <button
                                                onClick={() => handleResolveOrder(order.id)}
                                                disabled={actionLoading === order.id}
                                                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200 disabled:opacity-50"
                                            >
                                                <CheckCircle className="h-4 w-4 mr-1" />
                                                {actionLoading === order.id ? 'Loading...' : 'Mark Complete'}
                                            </button>
                                        )}
                                        <Link
                                            href={`/admin/orders/${order.id}`}
                                            className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                                        >
                                            <Eye className="h-4 w-4 mr-1" />
                                            View Details
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Empty State */}
                {filteredOrders.length === 0 && !loading && (
                    <div className="text-center py-12 bg-white rounded-lg shadow">
                        <div className="text-gray-500">No orders found</div>
                        {searchTerm && (
                            <button
                                onClick={() => setSearchTerm('')}
                                className="mt-2 text-blue-600 hover:text-blue-500 font-medium"
                            >
                                Clear search
                            </button>
                        )}
                    </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6 rounded-lg shadow">
                        <div className="flex-1 flex justify-between sm:hidden">
                            <button
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                            >
                                Previous
                            </button>
                            <button
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                            >
                                Next
                            </button>
                        </div>
                        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                            <div>
                                <p className="text-sm text-gray-700">
                                    Showing page <span className="font-medium">{currentPage}</span> of{' '}
                                    <span className="font-medium">{totalPages}</span>
                                </p>
                            </div>
                            <div>
                                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                                    <button
                                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                        disabled={currentPage === 1}
                                        className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                                    >
                                        <ChevronLeft className="h-5 w-5" />
                                    </button>
                                    <button
                                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                        disabled={currentPage === totalPages}
                                        className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                                    >
                                        <ChevronRight className="h-5 w-5" />
                                    </button>
                                </nav>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    )
}