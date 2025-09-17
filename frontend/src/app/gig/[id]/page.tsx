'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { apiClient } from '@/lib/api-client'
import { useAuth } from '@/lib/auth-provider'
import {
    Star,
    Clock,
    User,
    ArrowLeft,
    Heart,
    Share2,
    Shield,
    Zap,
    CheckCircle,
    MessageCircle
} from 'lucide-react'

interface Gig {
    id: string
    title: string
    description: string
    price: number
    delivery_days: number
    category: string
    images: string[]
    status: string
    created_at: string
    seller: {
        id: string
        name: string
        email: string
        avatar?: string
    }
}

export default function GigDetailPage() {
    const params = useParams()
    const router = useRouter()
    const { user } = useAuth()
    const gigId = params.id as string

    const [gig, setGig] = useState<Gig | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [orderLoading, setOrderLoading] = useState(false)
    const [selectedImageIndex, setSelectedImageIndex] = useState(0)

    useEffect(() => {
        if (gigId) {
            fetchGig()
        }
    }, [gigId])

    const fetchGig = async () => {
        try {
            setLoading(true)
            setError('')

            const data = await apiClient.getGig(gigId) as Gig
            setGig(data)
        } catch (err: any) {
            console.error('Error fetching gig:', err)
            setError(err.message || 'Failed to load gig details')
        } finally {
            setLoading(false)
        }
    }

    const handleOrderNow = async () => {
        if (!user) {
            router.push('/auth/signin?redirect=' + encodeURIComponent(`/gig/${gigId}`))
            return
        }

        if (!gig) return

        // Check if user is trying to order their own gig
        if (user?.id === gig.seller.id) {
            alert("You can't order your own service!")
            return
        }

        try {
            setOrderLoading(true)

            // Create order via API (we'll implement this endpoint next)
            const order = await apiClient.createOrder({
                gig_id: gigId
            }) as { id: string }

            // Redirect to order confirmation or buyer dashboard
            router.push(`/dashboard/buyer?order=${order.id}`)
        } catch (err: any) {
            console.error('Error creating order:', err)
            alert(err.message || 'Failed to create order. Please try again.')
        } finally {
            setOrderLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <div className="max-w-6xl mx-auto px-4 py-8">
                    <div className="animate-pulse">
                        <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-2 space-y-6">
                                <div className="h-96 bg-gray-200 rounded-xl"></div>
                                <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                                <div className="h-4 bg-gray-200 rounded w-full"></div>
                                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                            </div>
                            <div className="h-96 bg-gray-200 rounded-xl"></div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    if (error || !gig) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-6xl mb-4">😔</div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Gig Not Found</h1>
                    <p className="text-gray-600 mb-6">
                        {error || "The service you're looking for doesn't exist or has been removed."}
                    </p>
                    <Link
                        href="/"
                        className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Browse
                    </Link>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-6xl mx-auto px-4 py-8">
                {/* Breadcrumb */}
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-6">
                    <Link href="/" className="hover:text-blue-600 transition-colors">
                        Home
                    </Link>
                    <span>/</span>
                    <Link href={`/?category=${gig.category}`} className="hover:text-blue-600 transition-colors">
                        {gig.category}
                    </Link>
                    <span>/</span>
                    <span className="text-gray-900">{gig.title}</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2">
                        {/* Gig Images */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-6">
                            {gig.images && gig.images.length > 0 ? (
                                <div>
                                    {/* Main Image */}
                                    <div className="relative h-96">
                                        <Image
                                            src={gig.images[selectedImageIndex]}
                                            alt={gig.title}
                                            fill
                                            className="object-cover"
                                        />
                                    </div>

                                    {/* Thumbnail Gallery */}
                                    {gig.images.length > 1 && (
                                        <div className="p-4 border-t border-gray-100">
                                            <div className="flex gap-2 overflow-x-auto">
                                                {gig.images.map((image, index) => (
                                                    <button
                                                        key={index}
                                                        onClick={() => setSelectedImageIndex(index)}
                                                        className={`relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-colors ${selectedImageIndex === index
                                                            ? 'border-blue-500'
                                                            : 'border-gray-200'
                                                            }`}
                                                    >
                                                        <Image
                                                            src={image}
                                                            alt={`${gig.title} ${index + 1}`}
                                                            fill
                                                            className="object-cover"
                                                        />
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="h-96 bg-gray-100 flex items-center justify-center">
                                    <div className="text-center text-gray-500">
                                        <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        <p>No images available</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Gig Details */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex-1">
                                    <h1 className="text-2xl font-bold text-gray-900 mb-2">{gig.title}</h1>
                                    <div className="flex items-center gap-4 text-sm text-gray-600">
                                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                                            {gig.category}
                                        </span>
                                        <div className="flex items-center">
                                            <Star className="w-4 h-4 mr-1 fill-yellow-400 text-yellow-400" />
                                            <span className="font-medium">4.9 (127 reviews)</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                        <Heart className="w-5 h-5" />
                                    </button>
                                    <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                                        <Share2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            <div className="prose max-w-none">
                                <h3 className="text-lg font-semibold text-gray-900 mb-3">About This Service</h3>
                                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                                    {gig.description}
                                </p>
                            </div>

                            {/* Features */}
                            <div className="mt-8 pt-6 border-t border-gray-100">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">What&apos;s Included</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="flex items-center">
                                        <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                                        <span className="text-gray-700">High-quality delivery</span>
                                    </div>
                                    <div className="flex items-center">
                                        <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                                        <span className="text-gray-700">Unlimited revisions</span>
                                    </div>
                                    <div className="flex items-center">
                                        <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                                        <span className="text-gray-700">Fast delivery</span>
                                    </div>
                                    <div className="flex items-center">
                                        <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                                        <span className="text-gray-700">Professional support</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Order Card */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sticky top-6">
                            <div className="text-center mb-6">
                                <div className="text-3xl font-bold text-gray-900 mb-2">
                                    ${gig.price}
                                </div>
                                <div className="flex items-center justify-center text-sm text-gray-600">
                                    <Clock className="w-4 h-4 mr-1" />
                                    <span>{gig.delivery_days} day{gig.delivery_days !== 1 ? 's' : ''} delivery</span>
                                </div>
                            </div>

                            <button
                                onClick={handleOrderNow}
                                disabled={orderLoading || (user?.id === gig.seller.id)}
                                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg hover:shadow-xl mb-4"
                            >
                                {orderLoading ? (
                                    <div className="flex items-center justify-center">
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Processing...
                                    </div>
                                ) : user?.id === gig.seller.id ? (
                                    "This is your service"
                                ) : (
                                    "Order Now"
                                )}
                            </button>

                            <button className="w-full border border-gray-300 text-gray-700 font-medium py-3 px-6 rounded-xl hover:bg-gray-50 transition-colors mb-6">
                                <MessageCircle className="w-4 h-4 mr-2 inline" />
                                Contact Seller
                            </button>

                            {/* Trust Badges */}
                            <div className="space-y-3 text-sm">
                                <div className="flex items-center text-gray-600">
                                    <Shield className="w-4 h-4 mr-2 text-green-500" />
                                    <span>100% Secure Payment</span>
                                </div>
                                <div className="flex items-center text-gray-600">
                                    <Zap className="w-4 h-4 mr-2 text-blue-500" />
                                    <span>Fast Delivery Guaranteed</span>
                                </div>
                            </div>
                        </div>

                        {/* Seller Info */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h3 className="font-semibold text-gray-900 mb-4">About the Seller</h3>

                            <div className="flex items-start space-x-3 mb-4">
                                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center overflow-hidden">
                                    {gig.seller.avatar ? (
                                        <Image
                                            src={gig.seller.avatar}
                                            alt={gig.seller.name}
                                            width={48}
                                            height={48}
                                            className="rounded-full"
                                        />
                                    ) : (
                                        <User className="w-6 h-6 text-gray-400" />
                                    )}
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-medium text-gray-900">{gig.seller.name}</h4>
                                    <div className="flex items-center text-sm text-gray-600 mt-1">
                                        <Star className="w-4 h-4 mr-1 fill-yellow-400 text-yellow-400" />
                                        <span>4.9 (234 reviews)</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2 text-sm text-gray-600">
                                <div className="flex justify-between">
                                    <span>Response time:</span>
                                    <span className="font-medium">1 hour</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Recent delivery:</span>
                                    <span className="font-medium">2 days</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Orders completed:</span>
                                    <span className="font-medium">150+</span>
                                </div>
                            </div>

                            <Link
                                href={`/seller/${gig.seller.id}`}
                                className="block w-full text-center border border-gray-300 text-gray-700 font-medium py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors mt-4"
                            >
                                View Profile
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}