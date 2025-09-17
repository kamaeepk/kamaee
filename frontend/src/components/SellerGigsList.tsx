'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { apiClient } from '@/lib/api-client'
import { useAuth } from '@/lib/auth-provider'
import { Edit, Trash2, Eye, MoreHorizontal, Image as ImageIcon } from 'lucide-react'
import Image from 'next/image'

interface Gig {
    id: string
    title: string
    description: string
    price: number
    delivery_days: number
    category: string
    images: string[]
    status: 'active' | 'paused' | 'draft' | 'pending'
    created_at: string
    order_count?: number
}

interface SellerGigsListProps {
    onEdit?: (gigId: string) => void
}

const statusColors = {
    active: 'bg-green-100 text-green-800',
    paused: 'bg-yellow-100 text-yellow-800',
    draft: 'bg-gray-100 text-gray-800',
    pending: 'bg-blue-100 text-blue-800'
}

const statusLabels = {
    active: 'Active',
    paused: 'Paused',
    draft: 'Draft',
    pending: 'Pending Approval'
}

export default function SellerGigsList({ onEdit }: SellerGigsListProps) {
    const { user } = useAuth()
    const supabase = createClient()

    const [gigs, setGigs] = useState<Gig[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        fetchGigs()
    }, [user])

    const fetchGigs = async () => {
        if (!user?.id) return

        try {
            setLoading(true)

            // Fetch gigs via API
            const data = await apiClient.getMyGigs()

            // Note: Order count will need to be added to the backend if needed
            const gigsWithOrderCount = Array.isArray(data) ? data.map((gig: any) => ({
                ...gig,
                order_count: gig.orders?.[0]?.count || 0
            })) : []

            setGigs(gigsWithOrderCount)
        } catch (err: any) {
            console.error('Error fetching gigs:', err)
            setError(err.message || 'Failed to load gigs')
        } finally {
            setLoading(false)
        }
    }

    const handleStatusToggle = async (gigId: string, currentStatus: string) => {
        try {
            const newStatus = currentStatus === 'active' ? 'paused' : 'active'

            await apiClient.updateGig(gigId, { status: newStatus as any })

            // Update local state
            setGigs(prev => prev.map(gig =>
                gig.id === gigId ? { ...gig, status: newStatus as any } : gig
            ))
        } catch (err: any) {
            console.error('Error updating gig status:', err)
            setError(err.message || 'Failed to update gig status')
        }
    }

    const handleDelete = async (gigId: string) => {
        if (!confirm('Are you sure you want to delete this gig? This action cannot be undone.')) {
            return
        }

        try {
            await apiClient.deleteGig(gigId)

            // Remove from local state
            setGigs(prev => prev.filter(gig => gig.id !== gigId))
        } catch (err: any) {
            console.error('Error deleting gig:', err)
            setError(err.message || 'Failed to delete gig')
        }
    }

    if (loading) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="animate-pulse space-y-4">
                    <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                    <div className="space-y-3">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="flex items-center space-x-4">
                                <div className="w-16 h-16 bg-gray-200 rounded-lg"></div>
                                <div className="flex-1 space-y-2">
                                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="text-center py-8">
                    <div className="text-red-600 mb-2">⚠️</div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Gigs</h3>
                    <p className="text-gray-600 mb-4">{error}</p>
                    <button
                        onClick={fetchGigs}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        )
    }

    if (gigs.length === 0) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <ImageIcon className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Gigs Yet</h3>
                    <p className="text-gray-600 mb-6">
                        Create your first gig to start selling your services
                    </p>
                    <a
                        href="/gigs/create"
                        className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Create Your First Gig
                    </a>
                </div>
            </div>
        )
    }

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold text-gray-900">Your Gigs</h2>
                    <span className="text-sm text-gray-500">{gigs.length} gig{gigs.length !== 1 ? 's' : ''}</span>
                </div>
            </div>

            <div className="divide-y divide-gray-200">
                {gigs.map((gig) => (
                    <div key={gig.id} className="p-6 hover:bg-gray-50 transition-colors">
                        <div className="flex items-start space-x-4">
                            {/* Gig Image */}
                            <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                                {gig.images && gig.images.length > 0 ? (
                                    <Image
                                        src={gig.images[0]}
                                        alt={gig.title}
                                        width={80}
                                        height={80}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <ImageIcon className="w-8 h-8 text-gray-400" />
                                    </div>
                                )}
                            </div>

                            {/* Gig Info */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <h3 className="text-lg font-medium text-gray-900 truncate">
                                            {gig.title}
                                        </h3>
                                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                            {gig.description}
                                        </p>
                                        <div className="flex items-center space-x-4 mt-3 text-sm text-gray-500">
                                            <span>${gig.price}</span>
                                            <span>•</span>
                                            <span>{gig.delivery_days} day{gig.delivery_days !== 1 ? 's' : ''}</span>
                                            <span>•</span>
                                            <span>{gig.category}</span>
                                            <span>•</span>
                                            <span>{gig.order_count || 0} order{(gig.order_count || 0) !== 1 ? 's' : ''}</span>
                                        </div>
                                    </div>

                                    {/* Status and Actions */}
                                    <div className="flex items-center space-x-3 ml-4">
                                        <span className={`inline-block px-2 py-1 text-xs rounded-full ${statusColors[gig.status]}`}>
                                            {statusLabels[gig.status]}
                                        </span>

                                        <div className="flex items-center space-x-1">
                                            {/* Toggle Status Button */}
                                            {(gig.status === 'active' || gig.status === 'paused') && (
                                                <button
                                                    onClick={() => handleStatusToggle(gig.id, gig.status)}
                                                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                    title={gig.status === 'active' ? 'Pause gig' : 'Activate gig'}
                                                >
                                                    <Eye size={16} />
                                                </button>
                                            )}

                                            {/* Edit Button */}
                                            <button
                                                onClick={() => onEdit?.(gig.id)}
                                                className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                title="Edit gig"
                                            >
                                                <Edit size={16} />
                                            </button>

                                            {/* Delete Button */}
                                            <button
                                                onClick={() => handleDelete(gig.id)}
                                                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Delete gig"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}