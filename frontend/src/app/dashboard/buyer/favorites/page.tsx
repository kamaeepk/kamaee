'use client'

import { useState, useEffect, Suspense } from 'react'
import { useAuth } from '@/lib/auth-provider'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import DashboardLayout from '@/components/DashboardLayout'
import { apiClient } from '@/lib/api-client'
import Image from 'next/image'
import Link from 'next/link'
import {
    Star,
    Heart,
    Package,
    Clock,
    DollarSign,
    Search,
    Filter,
    Grid,
    List,
    Trash2
} from 'lucide-react'

interface FavoriteGig {
    id: string
    gig: {
        id: string
        title: string
        description: string
        price: number
        delivery_days: number
        category: string
        images: string[]
        rating: number
        reviews_count: number
        seller: {
            name: string
            avatar?: string
            level: string
        }
    }
    added_at: string
}

function BuyerFavoritesContent() {
    const { user } = useAuth()
    const [favorites, setFavorites] = useState<FavoriteGig[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('')
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

    const categories = [
        'Design',
        'Development',
        'Writing',
        'Video',
        'Marketing',
        'Music',
        'Business',
        'Lifestyle'
    ]

    useEffect(() => {
        if (user) {
            fetchFavorites()
        }
    }, [user])

    const fetchFavorites = async () => {
        try {
            setLoading(true)
            setError('')

            // Mock data for demonstration
            const mockFavorites: FavoriteGig[] = [
                {
                    id: '1',
                    gig: {
                        id: 'gig1',
                        title: 'Professional Logo Design for Your Brand',
                        description: 'I will create a professional, unique logo design for your business. Includes 3 concepts, unlimited revisions, and source files.',
                        price: 50,
                        delivery_days: 3,
                        category: 'Design',
                        images: ['/api/placeholder/300/200'],
                        rating: 4.9,
                        reviews_count: 127,
                        seller: {
                            name: 'John Designer',
                            avatar: '',
                            level: 'Level 2'
                        }
                    },
                    added_at: '2024-03-15T10:30:00Z'
                },
                {
                    id: '2',
                    gig: {
                        id: 'gig2',
                        title: 'React.js Web Application Development',
                        description: 'Full-stack React development with modern UI/UX. Includes responsive design, API integration, and deployment.',
                        price: 250,
                        delivery_days: 7,
                        category: 'Development',
                        images: ['/api/placeholder/300/200'],
                        rating: 5.0,
                        reviews_count: 89,
                        seller: {
                            name: 'Sarah Developer',
                            avatar: '',
                            level: 'Top Rated'
                        }
                    },
                    added_at: '2024-03-10T14:20:00Z'
                },
                {
                    id: '3',
                    gig: {
                        id: 'gig3',
                        title: 'Professional Content Writing & SEO',
                        description: 'High-quality blog posts and articles optimized for SEO. 1000+ words, keyword research included.',
                        price: 35,
                        delivery_days: 2,
                        category: 'Writing',
                        images: ['/api/placeholder/300/200'],
                        rating: 4.8,
                        reviews_count: 234,
                        seller: {
                            name: 'Emma Writer',
                            avatar: '',
                            level: 'Level 2'
                        }
                    },
                    added_at: '2024-03-08T09:15:00Z'
                }
            ]

            setFavorites(mockFavorites)
        } catch (err: any) {
            console.error('Error fetching favorites:', err)
            setError(err.message || 'Failed to load favorites')
        } finally {
            setLoading(false)
        }
    }

    const handleRemoveFavorite = async (favoriteId: string) => {
        try {
            // In a real app, this would call the API
            setFavorites(prev => prev.filter(fav => fav.id !== favoriteId))
        } catch (err: any) {
            console.error('Error removing favorite:', err)
            alert('Failed to remove from favorites')
        }
    }

    const filteredFavorites = favorites.filter(favorite => {
        const matchesSearch = favorite.gig.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            favorite.gig.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            favorite.gig.seller.name.toLowerCase().includes(searchTerm.toLowerCase())

        const matchesCategory = selectedCategory === '' || favorite.gig.category === selectedCategory

        return matchesSearch && matchesCategory
    })

    if (loading) {
        return (
            <DashboardLayout title="Favorites">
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
        <DashboardLayout title="Favorites">
            <div className="max-w-6xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">
                        My Favorites
                    </h1>
                    <p className="text-gray-600">
                        Services you&apos;ve saved for later
                    </p>
                </div>

                {/* Filters and Search */}
                <div className="mb-6">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        {/* Search and Category Filter */}
                        <div className="flex flex-col sm:flex-row gap-4 flex-1">
                            <div className="relative flex-1 max-w-md">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <input
                                    type="text"
                                    placeholder="Search favorites..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500"
                                />
                            </div>

                            <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                            >
                                <option value="">All Categories</option>
                                {categories.map(category => (
                                    <option key={category} value={category}>{category}</option>
                                ))}
                            </select>
                        </div>

                        {/* View Mode Toggle */}
                        <div className="flex items-center space-x-2">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                <Grid className="w-5 h-5" />
                            </button>
                            <button
                                onClick={() => setViewMode('list')}
                                className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                <List className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                        <p className="text-red-600">{error}</p>
                    </div>
                )}

                {/* Results */}
                {filteredFavorites.length === 0 ? (
                    <div className="text-center py-12">
                        <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No favorites found</h3>
                        <p className="text-gray-600 mb-6">
                            {searchTerm || selectedCategory
                                ? 'Try adjusting your search or filters.'
                                : "You haven&apos;t saved any services yet. Browse services and click the heart icon to add them here."}
                        </p>
                        <Link
                            href="/gigs"
                            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            Browse Services
                        </Link>
                    </div>
                ) : (
                    <>
                        {/* Results Count */}
                        <div className="mb-4">
                            <p className="text-gray-600">
                                {filteredFavorites.length} favorite{filteredFavorites.length !== 1 ? 's' : ''} found
                            </p>
                        </div>

                        {/* Favorites Grid/List */}
                        {viewMode === 'grid' ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filteredFavorites.map((favorite) => (
                                    <FavoriteGigCard
                                        key={favorite.id}
                                        favorite={favorite}
                                        onRemove={handleRemoveFavorite}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {filteredFavorites.map((favorite) => (
                                    <FavoriteGigListItem
                                        key={favorite.id}
                                        favorite={favorite}
                                        onRemove={handleRemoveFavorite}
                                    />
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>
        </DashboardLayout>
    )
}

function FavoriteGigCard({ favorite, onRemove }: { favorite: FavoriteGig; onRemove: (id: string) => void }) {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
            {/* Image */}
            <div className="relative h-48">
                <Image
                    src={favorite.gig.images[0] || '/placeholder-image.jpg'}
                    alt={favorite.gig.title}
                    fill
                    className="object-cover"
                />
                <button
                    onClick={() => onRemove(favorite.id)}
                    className="absolute top-3 right-3 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center hover:bg-white transition-colors"
                >
                    <Heart className="w-4 h-4 text-red-500 fill-current" />
                </button>
            </div>

            {/* Content */}
            <div className="p-4">
                <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                    {favorite.gig.title}
                </h3>

                <div className="flex items-center mb-2">
                    <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center mr-2">
                        <span className="text-xs font-medium text-gray-600">
                            {favorite.gig.seller.name[0].toUpperCase()}
                        </span>
                    </div>
                    <span className="text-sm text-gray-600">{favorite.gig.seller.name}</span>
                    <span className="text-xs text-blue-600 ml-2">{favorite.gig.seller.level}</span>
                </div>

                <div className="flex items-center mb-3">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="text-sm font-medium text-gray-900 ml-1">{favorite.gig.rating}</span>
                    <span className="text-sm text-gray-500 ml-1">({favorite.gig.reviews_count})</span>
                </div>

                <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                    <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        <span>{favorite.gig.delivery_days} days</span>
                    </div>
                    <span className="text-xs">Added {new Date(favorite.added_at).toLocaleDateString()}</span>
                </div>

                <div className="flex items-center justify-between">
                    <div className="flex items-center">
                        <DollarSign className="w-4 h-4 text-gray-400" />
                        <span className="font-semibold text-gray-900">{favorite.gig.price}</span>
                    </div>
                    <Link
                        href={`/gig/${favorite.gig.id}`}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                    >
                        View Gig
                    </Link>
                </div>
            </div>
        </div>
    )
}

function FavoriteGigListItem({ favorite, onRemove }: { favorite: FavoriteGig; onRemove: (id: string) => void }) {
    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow">
            <div className="flex items-start space-x-4">
                {/* Image */}
                <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                    <Image
                        src={favorite.gig.images[0] || '/placeholder-image.jpg'}
                        alt={favorite.gig.title}
                        fill
                        className="object-cover"
                    />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                        <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 mb-1">
                                {favorite.gig.title}
                            </h3>
                            <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                                {favorite.gig.description}
                            </p>

                            <div className="flex items-center space-x-4 text-sm text-gray-600">
                                <div className="flex items-center">
                                    <div className="w-5 h-5 bg-gray-100 rounded-full flex items-center justify-center mr-1">
                                        <span className="text-xs font-medium">
                                            {favorite.gig.seller.name[0].toUpperCase()}
                                        </span>
                                    </div>
                                    <span>{favorite.gig.seller.name}</span>
                                </div>

                                <div className="flex items-center">
                                    <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
                                    <span>{favorite.gig.rating} ({favorite.gig.reviews_count})</span>
                                </div>

                                <div className="flex items-center">
                                    <Clock className="w-4 h-4 mr-1" />
                                    <span>{favorite.gig.delivery_days} days</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center space-x-2 ml-4">
                            <div className="text-right">
                                <div className="font-semibold text-gray-900">${favorite.gig.price}</div>
                                <div className="text-xs text-gray-500">
                                    Added {new Date(favorite.added_at).toLocaleDateString()}
                                </div>
                            </div>

                            <div className="flex flex-col space-y-2">
                                <Link
                                    href={`/gig/${favorite.gig.id}`}
                                    className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition-colors text-center"
                                >
                                    View
                                </Link>
                                <button
                                    onClick={() => onRemove(favorite.id)}
                                    className="px-3 py-1 border border-red-300 text-red-600 rounded text-sm hover:bg-red-50 transition-colors"
                                >
                                    <Trash2 className="w-3 h-3 inline" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default function BuyerFavorites() {
    return (
        <ProtectedRoute allowedRoles={['buyer']}>
            <Suspense fallback={<div>Loading...</div>}>
                <BuyerFavoritesContent />
            </Suspense>
        </ProtectedRoute>
    )
}