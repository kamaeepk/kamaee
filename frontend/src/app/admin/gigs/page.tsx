'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import AdminLayout from '@/components/admin/AdminLayout'
import { apiClient } from '@/lib/api-client'
import {
    Search,
    Filter,
    Check,
    X,
    Eye,
    ChevronLeft,
    ChevronRight,
    DollarSign,
    Calendar,
    Tag
} from 'lucide-react'

interface Gig {
    id: string
    title: string
    description: string
    price: number
    delivery_days: number
    category: string
    status: 'active' | 'paused' | 'draft' | 'pending'
    images: string[]
    created_at: string
    seller: {
        id: string
        name: string
        email: string
        role: string
        created_at: string
    }
}

export default function AdminGigs() {
    const [gigs, setGigs] = useState<Gig[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'paused' | 'draft' | 'pending'>('all')
    const [currentPage, setCurrentPage] = useState(1)
    const [totalGigs, setTotalGigs] = useState(0)
    const [actionLoading, setActionLoading] = useState<string | null>(null)

    const gigsPerPage = 10

    useEffect(() => {
        fetchGigs()
    }, [currentPage, statusFilter])

    const fetchGigs = async () => {
        try {
            setLoading(true)
            setError('')

            const params: any = {
                skip: (currentPage - 1) * gigsPerPage,
                limit: gigsPerPage
            }

            if (statusFilter !== 'all') {
                params.status_filter = statusFilter
            }

            const data = await apiClient.getAllGigs(params) as Gig[]
            setGigs(data)
            setTotalGigs(data.length) // This would be better with a total count from API
        } catch (err: any) {
            console.error('Error fetching gigs:', err)
            setError(err.message || 'Failed to load gigs')
        } finally {
            setLoading(false)
        }
    }

    const handleApproveGig = async (gigId: string) => {
        try {
            setActionLoading(gigId)
            await apiClient.approveGig(gigId)
            await fetchGigs() // Refresh the list
        } catch (err: any) {
            console.error('Error approving gig:', err)
            alert(err.message || 'Failed to approve gig')
        } finally {
            setActionLoading(null)
        }
    }

    const handleRejectGig = async (gigId: string) => {
        try {
            setActionLoading(gigId)
            await apiClient.rejectGig(gigId)
            await fetchGigs() // Refresh the list
        } catch (err: any) {
            console.error('Error rejecting gig:', err)
            alert(err.message || 'Failed to reject gig')
        } finally {
            setActionLoading(null)
        }
    }

    const filteredGigs = gigs.filter(gig =>
        gig.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        gig.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        gig.seller.name.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const getStatusBadgeColor = (status: string) => {
        switch (status) {
            case 'active': return 'bg-green-100 text-green-800'
            case 'pending': return 'bg-yellow-100 text-yellow-800'
            case 'paused': return 'bg-red-100 text-red-800'
            case 'draft': return 'bg-gray-100 text-gray-800'
            default: return 'bg-gray-100 text-gray-800'
        }
    }

    const totalPages = Math.ceil(totalGigs / gigsPerPage)

    if (loading) {
        return (
            <AdminLayout title="Gigs Management">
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
        <AdminLayout title="Gigs Management">
            <div className="space-y-6">
                {/* Filters and Search */}
                <div className="bg-white shadow rounded-lg p-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Search Gigs
                            </label>
                            <div className="relative">
                                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Search by title, description, or seller..."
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
                                <option value="pending">Pending Approval</option>
                                <option value="active">Active</option>
                                <option value="paused">Paused</option>
                                <option value="draft">Draft</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Error State */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-md p-4">
                        <div className="text-red-800">{error}</div>
                        <button
                            onClick={fetchGigs}
                            className="mt-2 text-red-600 hover:text-red-500 font-medium"
                        >
                            Try again
                        </button>
                    </div>
                )}

                {/* Gigs Grid */}
                <div className="grid grid-cols-1 gap-6">
                    {filteredGigs.map((gig) => (
                        <div key={gig.id} className="bg-white shadow rounded-lg overflow-hidden">
                            <div className="p-6">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center space-x-2 mb-2">
                                            <h3 className="text-lg font-medium text-gray-900 truncate">
                                                {gig.title}
                                            </h3>
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeColor(gig.status)}`}>
                                                {gig.status}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                                            {gig.description}
                                        </p>
                                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm text-gray-500">
                                            <div className="flex items-center">
                                                <DollarSign className="h-4 w-4 mr-1" />
                                                ${gig.price}
                                            </div>
                                            <div className="flex items-center">
                                                <Calendar className="h-4 w-4 mr-1" />
                                                {gig.delivery_days} days
                                            </div>
                                            <div className="flex items-center">
                                                <Tag className="h-4 w-4 mr-1" />
                                                {gig.category}
                                            </div>
                                            <div className="flex items-center">
                                                <span className="font-medium">Seller:</span>
                                                <span className="ml-1">{gig.seller.name}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Gig Image */}
                                    {gig.images && gig.images.length > 0 && (
                                        <div className="ml-4 flex-shrink-0">
                                            <img
                                                src={gig.images[0]}
                                                alt={gig.title}
                                                className="h-20 w-20 object-cover rounded-lg"
                                            />
                                        </div>
                                    )}
                                </div>

                                <div className="mt-4 pt-4 border-t border-gray-200">
                                    <div className="flex items-center justify-between">
                                        <div className="text-sm text-gray-500">
                                            Created on {new Date(gig.created_at).toLocaleDateString()}
                                        </div>

                                        <div className="flex space-x-3">
                                            {gig.status === 'pending' && (
                                                <>
                                                    <button
                                                        onClick={() => handleRejectGig(gig.id)}
                                                        disabled={actionLoading === gig.id}
                                                        className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 disabled:opacity-50"
                                                    >
                                                        <X className="h-4 w-4 mr-1" />
                                                        {actionLoading === gig.id ? 'Loading...' : 'Reject'}
                                                    </button>
                                                    <button
                                                        onClick={() => handleApproveGig(gig.id)}
                                                        disabled={actionLoading === gig.id}
                                                        className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200 disabled:opacity-50"
                                                    >
                                                        <Check className="h-4 w-4 mr-1" />
                                                        {actionLoading === gig.id ? 'Loading...' : 'Approve'}
                                                    </button>
                                                </>
                                            )}
                                            <Link
                                                href={`/gig/${gig.id}`}
                                                className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                                            >
                                                <Eye className="h-4 w-4 mr-1" />
                                                View
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Empty State */}
                {filteredGigs.length === 0 && !loading && (
                    <div className="text-center py-12 bg-white rounded-lg shadow">
                        <div className="text-gray-500">No gigs found</div>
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