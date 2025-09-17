'use client'

import { useState } from 'react'
import { Search } from 'lucide-react'

export function SearchBar() {
    const [query, setQuery] = useState('')

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
        // Navigate to gigs page with search query
        window.location.href = `/gigs?search=${encodeURIComponent(query)}`
    }

    return (
        <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
            <div className="relative">
                <input
                    type="text"
                    placeholder="What service are you looking for?"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="w-full px-6 py-4 pr-12 text-lg rounded-full border-0 shadow-lg focus:ring-4 focus:ring-white/30 focus:outline-none text-secondary-900"
                />
                <button
                    type="submit"
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-primary-600 hover:bg-primary-700 text-white p-3 rounded-full transition-colors"
                >
                    <Search size={20} />
                </button>
            </div>
        </form>
    )
}