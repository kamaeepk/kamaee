import Link from 'next/link'
import Image from 'next/image'
import { Star, Clock } from 'lucide-react'
import { Gig } from '@/types'

interface GigCardProps {
    gig: Gig & {
        seller?: {
            name: string
            avatar?: string
        }
    }
}

export function GigCard({ gig }: GigCardProps) {
    return (
        <Link href={`/gigs/${gig.id}`} className="block">
            <div className="card hover:shadow-lg transition-shadow cursor-pointer">
                {/* Gig Image */}
                <div className="relative h-48 mb-4 rounded-lg overflow-hidden bg-secondary-100">
                    {gig.images[0] ? (
                        <Image
                            src={gig.images[0]}
                            alt={gig.title}
                            fill
                            className="object-cover"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-secondary-400">
                            No Image
                        </div>
                    )}
                </div>

                {/* Seller Info */}
                <div className="flex items-center mb-3">
                    <div className="w-8 h-8 rounded-full bg-secondary-200 flex items-center justify-center mr-3">
                        {gig.seller?.avatar ? (
                            <Image
                                src={gig.seller.avatar}
                                alt={gig.seller.name}
                                width={32}
                                height={32}
                                className="rounded-full"
                            />
                        ) : (
                            <span className="text-sm font-medium">
                                {gig.seller?.name?.charAt(0) || 'U'}
                            </span>
                        )}
                    </div>
                    <span className="text-sm text-secondary-600">
                        {gig.seller?.name || 'Unknown Seller'}
                    </span>
                </div>

                {/* Gig Title */}
                <h3 className="font-semibold text-secondary-900 mb-2 line-clamp-2">
                    {gig.title}
                </h3>

                {/* Rating (mock) */}
                <div className="flex items-center mb-3">
                    <div className="flex items-center">
                        <Star size={16} className="text-yellow-400 fill-current" />
                        <span className="text-sm font-medium ml-1">4.9</span>
                        <span className="text-sm text-secondary-500 ml-1">(234)</span>
                    </div>
                </div>

                {/* Category & Delivery */}
                <div className="flex items-center justify-between mb-4 text-sm text-secondary-600">
                    <span className="bg-secondary-100 px-2 py-1 rounded">
                        {gig.category}
                    </span>
                    <div className="flex items-center">
                        <Clock size={14} className="mr-1" />
                        <span>{gig.delivery_days} days</span>
                    </div>
                </div>

                {/* Price */}
                <div className="flex items-center justify-between">
                    <span className="text-sm text-secondary-600">Starting at</span>
                    <span className="text-xl font-bold text-secondary-900">
                        ${gig.price}
                    </span>
                </div>
            </div>
        </Link>
    )
}