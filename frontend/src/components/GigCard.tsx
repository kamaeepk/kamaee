'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Star, Clock, User } from 'lucide-react'

interface Gig {
    id: string
    title: string
    description: string
    price: number
    delivery_days: number
    category: string
    images: string[]
    seller: {
        name: string
        avatar?: string
    }
}

interface GigCardProps {
    gig: Gig
}

export default function GigCard({ gig }: GigCardProps) {
    return (
        <Link href={`/gig/${gig.id}`} className="block group">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 transform group-hover:scale-[1.02]">
                {/* Gig Image */}
                <div className="relative h-48 overflow-hidden">
                    {gig.images && gig.images.length > 0 ? (
                        <Image
                            src={gig.images[0]}
                            alt={gig.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                    ) : (
                        <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                            <div className="text-gray-400 text-center">
                                <svg className="w-12 h-12 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                <p className="text-sm">No image</p>
                            </div>
                        </div>
                    )}

                    {/* Category Badge */}
                    <div className="absolute top-3 left-3">
                        <span className="inline-block px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-medium text-gray-700 rounded-full">
                            {gig.category}
                        </span>
                    </div>

                    {/* Price Badge */}
                    <div className="absolute top-3 right-3">
                        <span className="inline-block px-2 py-1 bg-green-500 text-white text-sm font-semibold rounded-full">
                            ${gig.price}
                        </span>
                    </div>
                </div>

                {/* Gig Content */}
                <div className="p-4">
                    {/* Title */}
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                        {gig.title}
                    </h3>

                    {/* Description */}
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                        {gig.description}
                    </p>

                    {/* Seller Info */}
                    <div className="flex items-center mb-3">
                        <div className="flex items-center text-sm text-gray-500">
                            {gig.seller.avatar ? (
                                <Image
                                    src={gig.seller.avatar}
                                    alt={gig.seller.name}
                                    width={20}
                                    height={20}
                                    className="rounded-full mr-2"
                                />
                            ) : (
                                <User className="w-4 h-4 mr-2" />
                            )}
                            <span className="truncate">{gig.seller.name}</span>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                        {/* Delivery Time */}
                        <div className="flex items-center text-sm text-gray-500">
                            <Clock className="w-4 h-4 mr-1" />
                            <span>{gig.delivery_days} day{gig.delivery_days !== 1 ? 's' : ''}</span>
                        </div>

                        {/* Rating (placeholder for now) */}
                        <div className="flex items-center text-sm text-gray-500">
                            <Star className="w-4 h-4 mr-1 fill-yellow-400 text-yellow-400" />
                            <span>4.9</span>
                        </div>
                    </div>
                </div>
            </div>
        </Link>
    )
}