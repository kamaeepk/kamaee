'use client'

import { useState } from 'react'
import { Search, Filter, SlidersHorizontal } from 'lucide-react'

interface SearchFiltersProps {
    onSearch: (searchTerm: string) => void
    onCategoryFilter: (category: string) => void
    onPriceFilter: (minPrice: number | null, maxPrice: number | null) => void
    categories: string[]
    loading?: boolean
}

const priceRanges = [
    { label: 'Any Price', min: null, max: null },
    { label: 'Under $25', min: null, max: 25 },
    { label: '$25 - $50', min: 25, max: 50 },
    { label: '$50 - $100', min: 50, max: 100 },
    { label: '$100 - $200', min: 100, max: 200 },
    { label: 'Over $200', min: 200, max: null },
]

export default function SearchFilters({
    onSearch,
    onCategoryFilter,
    onPriceFilter,
    categories,
    loading = false
}: SearchFiltersProps) {
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('')
    const [selectedPriceRange, setSelectedPriceRange] = useState(0)
    const [showFilters, setShowFilters] = useState(false)

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
        onSearch(searchTerm)
    }

    const handleCategoryChange = (category: string) => {
        setSelectedCategory(category)
        onCategoryFilter(category)
    }

    const handlePriceChange = (index: number) => {
        setSelectedPriceRange(index)
        const range = priceRanges[index]
        onPriceFilter(range.min, range.max)
    }

    const clearFilters = () => {
        setSearchTerm('')
        setSelectedCategory('')
        setSelectedPriceRange(0)
        onSearch('')
        onCategoryFilter('')
        onPriceFilter(null, null)
    }

    return (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-8">
            <div className="flex flex-col lg:flex-row gap-4">
                {/* Search Bar */}
                <form onSubmit={handleSearch} className="flex-1">
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="w-5 h-5 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search for services..."
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all duration-200 text-gray-900"
                            disabled={loading}
                        />
                    </div>
                </form>

                {/* Filter Toggle Button */}
                <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="lg:hidden flex items-center justify-center px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors"
                >
                    <SlidersHorizontal className="w-5 h-5 mr-2" />
                    Filters
                </button>

                {/* Quick Category Buttons (Desktop) */}
                <div className="hidden lg:flex items-center gap-2">
                    <select
                        value={selectedCategory}
                        onChange={(e) => handleCategoryChange(e.target.value)}
                        className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white text-gray-900"
                        disabled={loading}
                    >
                        <option value="">All Categories</option>
                        {categories.map(category => (
                            <option key={category} value={category}>
                                {category}
                            </option>
                        ))}
                    </select>

                    <select
                        value={selectedPriceRange}
                        onChange={(e) => handlePriceChange(parseInt(e.target.value))}
                        className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white text-gray-900"
                        disabled={loading}
                    >
                        {priceRanges.map((range, index) => (
                            <option key={index} value={index}>
                                {range.label}
                            </option>
                        ))}
                    </select>

                    {(searchTerm || selectedCategory || selectedPriceRange > 0) && (
                        <button
                            onClick={clearFilters}
                            className="px-4 py-3 text-gray-600 hover:text-gray-800 transition-colors"
                            disabled={loading}
                        >
                            Clear
                        </button>
                    )}
                </div>
            </div>

            {/* Mobile Filters */}
            {showFilters && (
                <div className="lg:hidden mt-4 pt-4 border-t border-gray-200 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Category
                        </label>
                        <select
                            value={selectedCategory}
                            onChange={(e) => handleCategoryChange(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white text-gray-900"
                            disabled={loading}
                        >
                            <option value="">All Categories</option>
                            {categories.map(category => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Price Range
                        </label>
                        <select
                            value={selectedPriceRange}
                            onChange={(e) => handlePriceChange(parseInt(e.target.value))}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white text-gray-900"
                            disabled={loading}
                        >
                            {priceRanges.map((range, index) => (
                                <option key={index} value={index}>
                                    {range.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    {(searchTerm || selectedCategory || selectedPriceRange > 0) && (
                        <button
                            onClick={clearFilters}
                            className="w-full px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors"
                            disabled={loading}
                        >
                            Clear All Filters
                        </button>
                    )}
                </div>
            )}
        </div>
    )
}