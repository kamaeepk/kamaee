'use client'

import { Suspense } from 'react'
import GigBrowser from '@/components/GigBrowser'

function GigsPageContent() {
    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        Browse Services
                    </h1>
                    <p className="text-gray-600">
                        Discover talented freelancers and find the perfect service for your project
                    </p>
                </div>

                <GigBrowser />
            </div>
        </div>
    )
}

export default function GigsPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
            </div>
        }>
            <GigsPageContent />
        </Suspense>
    )
}
