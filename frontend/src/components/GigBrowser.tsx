'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { apiClient } from '@/lib/api-client'
import { clientCache } from '@/lib/cache'
import GigCard from '@/components/GigCard'
import SearchFilters from '@/components/SearchFilters'
import { Loader2, Package, RefreshCw } from 'lucide-react'

interface Gig {
    id: string
    title: string
    description: string
    price: number
    delivery_days: number
    category: string
    images: string[]
    status: string
    seller: {
        name: string
        avatar?: string
    }
}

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

export default function GigBrowser() {
    const [gigs, setGigs] = useState<Gig[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [retryCount, setRetryCount] = useState(0)
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('')
    const [priceRange, setPriceRange] = useState<{ min: number | null, max: number | null }>({ min: null, max: null })
    const abortControllerRef = useRef<AbortController | null>(null)

    useEffect(() => {
        fetchGigs()

        // Cleanup function to abort requests on unmount
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort()
            }
        }
    }, [searchTerm, selectedCategory, priceRange])

    const getCacheKey = useCallback((params: any) => {
        return JSON.stringify({ searchTerm, selectedCategory, priceRange, ...params })
    }, [searchTerm, selectedCategory, priceRange])

    const fetchGigs = useCallback(async (retryAttempt = 0) => {
        try {
            // Abort previous request if it exists
            if (abortControllerRef.current) {
                abortControllerRef.current.abort()
            }

            // Create new abort controller for this request
            abortControllerRef.current = new AbortController()

            setLoading(true)
            setError('')

            const params: any = {
                limit: 20, // Reduced initial load size for faster response
            }

            if (searchTerm) {
                params.search = searchTerm
            }

            if (selectedCategory) {
                params.category = selectedCategory
            }

            // Check cache first
            const cacheKey = getCacheKey(params)
            const cached = clientCache.get<Gig[]>(cacheKey)

            if (cached) {
                let filteredGigs = cached

                // Apply price filter
                if (priceRange.min !== null || priceRange.max !== null) {
                    filteredGigs = filteredGigs.filter((gig: Gig) => {
                        if (priceRange.min !== null && gig.price < priceRange.min) return false
                        if (priceRange.max !== null && gig.price > priceRange.max) return false
                        return true
                    })
                }

                setGigs(filteredGigs)
                setLoading(false)
                setRetryCount(0)
                return
            }

            // Add timeout for the fetch request
            const timeoutId = setTimeout(() => {
                if (abortControllerRef.current) {
                    abortControllerRef.current.abort()
                }
            }, 15000) // 15 second timeout (increased for slow connections)

            try {
                const data = await apiClient.getGigs(params, abortControllerRef.current.signal)
                clearTimeout(timeoutId)

                let filteredGigs = Array.isArray(data) ? data : []

                // Cache the raw data (cache for 10 minutes for main page)
                const cacheTimeout = (!searchTerm && !selectedCategory) ? 10 * 60 * 1000 : 5 * 60 * 1000
                clientCache.set(cacheKey, filteredGigs, cacheTimeout)

                // Filter by price range client-side (temporary solution)
                if (priceRange.min !== null || priceRange.max !== null) {
                    filteredGigs = filteredGigs.filter((gig: Gig) => {
                        if (priceRange.min !== null && gig.price < priceRange.min) return false
                        if (priceRange.max !== null && gig.price > priceRange.max) return false
                        return true
                    })
                }

                setGigs(filteredGigs)
                setRetryCount(0) // Reset retry count on success
            } catch (fetchError: any) {
                clearTimeout(timeoutId)

                // Check if we have any cached data to fall back to (even expired)
                const fallbackKey = getCacheKey({ limit: 20 }) // Get default gigs as fallback
                const fallbackData = clientCache.get<Gig[]>(fallbackKey)

                if (fallbackData && fallbackData.length > 0 && retryAttempt === 0) {
                    console.log('Using fallback data due to API error')
                    setGigs(fallbackData)
                    setError('Using cached data - some content may be outdated')
                    setLoading(false)
                    return
                }

                throw fetchError
            }
        } catch (err: any) {
            // Don't show error for aborted requests
            if (err.name === 'AbortError') {
                return
            }

            console.error('Error fetching gigs:', err)

            // Enhanced retry logic for network errors
            const isNetworkError = err.message.includes('fetch') ||
                err.message.includes('network') ||
                err.message.includes('timeout') ||
                err.code === 'NETWORK_ERROR'

            if (retryAttempt < 3 && isNetworkError) {
                console.log(`Retrying fetch gigs, attempt ${retryAttempt + 1}`)
                setRetryCount(retryAttempt + 1)

                // Exponential backoff with jitter
                const delay = Math.min(1000 * Math.pow(2, retryAttempt) + Math.random() * 1000, 8000)
                setTimeout(() => fetchGigs(retryAttempt + 1), delay)
                return
            }

            // Show user-friendly error messages
            let userMessage = 'Failed to load services'
            if (isNetworkError) {
                userMessage = 'Network error - please check your connection and try again'
            } else if (err.message.includes('timeout')) {
                userMessage = 'Request timed out - the server may be busy'
            } else if (err.message.includes('500')) {
                userMessage = 'Server error - please try again later'
            }

            setError(userMessage)
            setGigs([]) // Clear gigs on error
        } finally {
            setLoading(false)
        }
    }, [searchTerm, selectedCategory, priceRange, getCacheKey])

    const handleSearch = (term: string) => {
        setSearchTerm(term)
    }

    const handleCategoryFilter = (category: string) => {
        setSelectedCategory(category)
    }

    const handlePriceFilter = (min: number | null, max: number | null) => {
        setPriceRange({ min, max })
    }

    const handleRetry = () => {
        setRetryCount(0)
        fetchGigs()
    }

    if (error) {
        return (
            <div className="max-w-6xl mx-auto px-4 py-8">
                <div className="text-center py-12">
                    <div className="text-red-600 mb-4">⚠️</div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Gigs</h3>
                    <p className="text-gray-600 mb-4">{error}</p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <button
                            onClick={handleRetry}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Retrying...
                                </>
                            ) : (
                                <>
                                    <RefreshCw className="w-4 h-4 mr-2" />
                                    Try Again
                                </>
                            )}
                        </button>
                        {retryCount > 0 && (
                            <span className="text-sm text-gray-500 flex items-center">
                                Retry attempt: {retryCount}/2
                            </span>
                        )}
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            {/* Search and Filters */}
            <SearchFilters
                onSearch={handleSearch}
                onCategoryFilter={handleCategoryFilter}
                onPriceFilter={handlePriceFilter}
                categories={categories}
                loading={loading}
            />

            {/* Results Header */}
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                    {searchTerm || selectedCategory ? 'Search Results' : 'Featured Services'}
                </h2>
                <span className="text-gray-500">
                    {loading ? 'Loading...' : `${gigs.length} service${gigs.length !== 1 ? 's' : ''} found`}
                </span>
            </div>

            {/* Loading State */}
            {loading && (
                <div className="space-y-6">
                    {/* Loading indicator with progress */}
                    <div className="text-center py-4">
                        <div className="flex items-center justify-center space-x-2">
                            <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                            <span className="text-sm text-gray-600">
                                {retryCount > 0 ? `Retrying... (${retryCount}/2)` : 'Loading amazing services...'}
                            </span>
                        </div>
                        {retryCount === 0 && (
                            <div className="mt-2 max-w-xs mx-auto bg-gray-200 rounded-full h-1">
                                <div className="bg-blue-600 h-1 rounded-full animate-pulse" style={{ width: '70%' }}></div>
                            </div>
                        )}
                    </div>

                    {/* Improved skeleton grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {[...Array(8)].map((_, i) => (
                            <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                                {/* Image skeleton with shimmer effect */}
                                <div className="h-48 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 animate-pulse relative overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] animate-[shimmer_1.5s_infinite]"></div>
                                </div>
                                <div className="p-4 space-y-3">
                                    {/* Title skeleton */}
                                    <div className="h-4 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded animate-pulse relative overflow-hidden" style={{ width: `${75 + Math.random() * 20}%` }}>
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] animate-[shimmer_1.5s_infinite_0.5s]"></div>
                                    </div>
                                    {/* Description skeleton */}
                                    <div className="space-y-2">
                                        <div className="h-3 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded animate-pulse relative overflow-hidden">
                                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] animate-[shimmer_1.5s_infinite_1s]"></div>
                                        </div>
                                        <div className="h-3 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded animate-pulse relative overflow-hidden" style={{ width: `${60 + Math.random() * 30}%` }}>
                                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] animate-[shimmer_1.5s_infinite_1.5s]"></div>
                                        </div>
                                    </div>
                                    {/* Price and rating skeleton */}
                                    <div className="flex justify-between items-center pt-2">
                                        <div className="h-3 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded animate-pulse relative overflow-hidden w-16">
                                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] animate-[shimmer_1.5s_infinite_2s]"></div>
                                        </div>
                                        <div className="h-3 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded animate-pulse relative overflow-hidden w-20">
                                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] animate-[shimmer_1.5s_infinite_2.5s]"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Gigs Grid */}
            {!loading && gigs.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {gigs.map((gig) => (
                        <GigCard key={gig.id} gig={gig} />
                    ))}
                </div>
            )}

            {/* Empty State */}
            {!loading && gigs.length === 0 && (
                <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Package className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Services Found</h3>
                    <p className="text-gray-600 mb-6">
                        {searchTerm || selectedCategory
                            ? 'Try adjusting your search criteria or browse all categories.'
                            : 'No services are currently available. Check back later!'
                        }
                    </p>
                    {(searchTerm || selectedCategory) && (
                        <button
                            onClick={() => {
                                setSearchTerm('')
                                setSelectedCategory('')
                                setPriceRange({ min: null, max: null })
                            }}
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            Clear Filters
                        </button>
                    )}
                </div>
            )}
        </div>
    )
}