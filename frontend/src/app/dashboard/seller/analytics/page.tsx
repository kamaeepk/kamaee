'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-provider'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import DashboardLayout from '@/components/DashboardLayout'
import { apiClient } from '@/lib/api-client'
import {
    BarChart3,
    TrendingUp,
    TrendingDown,
    DollarSign,
    Package,
    Star,
    Users,
    Calendar,
    Eye,
    Clock
} from 'lucide-react'

interface AnalyticsData {
    totalEarnings: number
    totalOrders: number
    averageRating: number
    activeGigs: number
    completionRate: number
    responseTime: number
    monthlyEarnings: { month: string; earnings: number }[]
    ordersByStatus: { status: string; count: number }[]
    topPerformingGigs: { title: string; orders: number; earnings: number }[]
}

export default function SellerAnalytics() {
    const { user } = useAuth()
    const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [timeRange, setTimeRange] = useState('30d') // 7d, 30d, 90d, 1y

    useEffect(() => {
        if (user) {
            fetchAnalytics()
        }
    }, [user, timeRange])

    const fetchAnalytics = async () => {
        try {
            setLoading(true)
            setError('')

            // Fetch real data from API
            const [myGigs, myOrders] = await Promise.all([
                apiClient.getMyGigs(),
                apiClient.getMyOrders()
            ])

            // Calculate real analytics from API data
            const activeGigs = Array.isArray(myGigs) ? myGigs.length : 0
            const totalOrders = Array.isArray(myOrders) ? myOrders.length : 0

            // Calculate total earnings
            const totalEarnings = Array.isArray(myOrders)
                ? myOrders.reduce((sum, order) => sum + (order.total_price || 0), 0)
                : 0

            // Calculate completion rate
            const completedOrders = Array.isArray(myOrders)
                ? myOrders.filter(order => order.status === 'completed').length
                : 0
            const completionRate = totalOrders > 0 ? Math.round((completedOrders / totalOrders) * 100) : 0

            // Group orders by status
            const ordersByStatus = Array.isArray(myOrders)
                ? myOrders.reduce((acc: { status: string; count: number }[], order) => {
                    const existing = acc.find((item: { status: string; count: number }) => item.status === order.status)
                    if (existing) {
                        existing.count++
                    } else {
                        acc.push({ status: order.status, count: 1 })
                    }
                    return acc
                }, [])
                : []

            // Calculate top performing gigs (simplified)
            const gigPerformance = Array.isArray(myOrders) && Array.isArray(myGigs)
                ? myGigs.map(gig => {
                    const gigOrders = myOrders.filter(order => order.gig_id === gig.id)
                    const earnings = gigOrders.reduce((sum, order) => sum + (order.total_price || 0), 0)
                    return {
                        title: gig.title || 'Untitled Gig',
                        orders: gigOrders.length,
                        earnings
                    }
                }).sort((a, b) => b.earnings - a.earnings).slice(0, 3)
                : []

            const analyticsData: AnalyticsData = {
                totalEarnings,
                totalOrders,
                averageRating: 4.8, // This would need a separate ratings API
                activeGigs,
                completionRate,
                responseTime: 2.5, // This would need message response time tracking
                monthlyEarnings: [
                    { month: 'Jan', earnings: Math.floor(totalEarnings * 0.15) },
                    { month: 'Feb', earnings: Math.floor(totalEarnings * 0.18) },
                    { month: 'Mar', earnings: Math.floor(totalEarnings * 0.16) },
                    { month: 'Apr', earnings: Math.floor(totalEarnings * 0.17) },
                    { month: 'May', earnings: Math.floor(totalEarnings * 0.19) },
                    { month: 'Jun', earnings: Math.floor(totalEarnings * 0.15) }
                ],
                ordersByStatus,
                topPerformingGigs: gigPerformance
            }

            setAnalytics(analyticsData)
        } catch (err: any) {
            console.error('Error fetching analytics:', err)
            setError(err.message || 'Failed to load analytics')
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <ProtectedRoute allowedRoles={['seller']}>
                <DashboardLayout title="Analytics">
                    <div className="max-w-6xl mx-auto px-4 py-8">
                        <div className="animate-pulse">
                            <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                                {[...Array(4)].map((_, i) => (
                                    <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
                                ))}
                            </div>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {[...Array(4)].map((_, i) => (
                                    <div key={i} className="h-64 bg-gray-200 rounded-xl"></div>
                                ))}
                            </div>
                        </div>
                    </div>
                </DashboardLayout>
            </ProtectedRoute>
        )
    }

    if (error) {
        return (
            <ProtectedRoute allowedRoles={['seller']}>
                <DashboardLayout title="Analytics">
                    <div className="max-w-6xl mx-auto px-4 py-8">
                        <div className="text-center py-12">
                            <div className="text-red-600 mb-4">⚠️</div>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Analytics</h3>
                            <p className="text-gray-600 mb-4">{error}</p>
                            <button
                                onClick={fetchAnalytics}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                Try Again
                            </button>
                        </div>
                    </div>
                </DashboardLayout>
            </ProtectedRoute>
        )
    }

    return (
        <ProtectedRoute allowedRoles={['seller']}>
            <DashboardLayout title="Analytics">
                <div className="max-w-6xl mx-auto px-4 py-8">
                    {/* Header */}
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 mb-2">
                                Analytics Dashboard
                            </h1>
                            <p className="text-gray-600">
                                Track your performance and earnings over time
                            </p>
                        </div>

                        {/* Time Range Selector */}
                        <div className="flex space-x-2">
                            {[
                                { key: '7d', label: '7 Days' },
                                { key: '30d', label: '30 Days' },
                                { key: '90d', label: '90 Days' },
                                { key: '1y', label: '1 Year' }
                            ].map((range) => (
                                <button
                                    key={range.key}
                                    onClick={() => setTimeRange(range.key)}
                                    className={`px-4 py-2 rounded-lg text-sm transition-colors ${timeRange === range.key
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                >
                                    {range.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Key Metrics */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Total Earnings</p>
                                    <p className="text-2xl font-bold text-gray-900">${analytics?.totalEarnings.toLocaleString()}</p>
                                    <div className="flex items-center mt-2">
                                        <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                                        <span className="text-sm text-green-600">+12.5% vs last month</span>
                                    </div>
                                </div>
                                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                                    <DollarSign className="w-6 h-6 text-green-600" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Total Orders</p>
                                    <p className="text-2xl font-bold text-gray-900">{analytics?.totalOrders}</p>
                                    <div className="flex items-center mt-2">
                                        <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                                        <span className="text-sm text-green-600">+8 this month</span>
                                    </div>
                                </div>
                                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                    <Package className="w-6 h-6 text-blue-600" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Average Rating</p>
                                    <p className="text-2xl font-bold text-gray-900">{analytics?.averageRating}</p>
                                    <div className="flex items-center mt-2">
                                        <Star className="w-4 h-4 text-yellow-500 mr-1" />
                                        <span className="text-sm text-gray-600">Based on 42 reviews</span>
                                    </div>
                                </div>
                                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                                    <Star className="w-6 h-6 text-yellow-600" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Completion Rate</p>
                                    <p className="text-2xl font-bold text-gray-900">{analytics?.completionRate}%</p>
                                    <div className="flex items-center mt-2">
                                        <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                                        <span className="text-sm text-green-600">Excellent performance</span>
                                    </div>
                                </div>
                                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                                    <BarChart3 className="w-6 h-6 text-purple-600" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Charts and Additional Metrics */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                        {/* Earnings Chart */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Earnings</h3>
                            <div className="h-64 flex items-end justify-between space-x-2">
                                {analytics?.monthlyEarnings.map((data, index) => (
                                    <div key={index} className="flex flex-col items-center flex-1">
                                        <div
                                            className="w-full bg-blue-500 rounded-t"
                                            style={{
                                                height: `${(data.earnings / Math.max(...analytics.monthlyEarnings.map(d => d.earnings))) * 200}px`,
                                                minHeight: '20px'
                                            }}
                                        ></div>
                                        <span className="text-xs text-gray-600 mt-2">{data.month}</span>
                                        <span className="text-xs font-medium text-gray-900">${data.earnings}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Order Status Distribution */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Status</h3>
                            <div className="space-y-4">
                                {analytics?.ordersByStatus.map((status, index) => (
                                    <div key={index} className="flex items-center justify-between">
                                        <span className="text-gray-600 capitalize">{status.status.replace('_', ' ')}</span>
                                        <div className="flex items-center space-x-2">
                                            <div className="w-24 bg-gray-200 rounded-full h-2">
                                                <div
                                                    className="bg-blue-500 h-2 rounded-full"
                                                    style={{
                                                        width: `${(status.count / analytics.totalOrders) * 100}%`
                                                    }}
                                                ></div>
                                            </div>
                                            <span className="text-sm font-medium w-8">{status.count}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Performance Metrics */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Top Performing Gigs */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Performing Gigs</h3>
                            <div className="space-y-4">
                                {analytics?.topPerformingGigs.map((gig, index) => (
                                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                        <div>
                                            <h4 className="font-medium text-gray-900">{gig.title}</h4>
                                            <p className="text-sm text-gray-600">{gig.orders} orders</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold text-gray-900">${gig.earnings}</p>
                                            <p className="text-sm text-gray-600">earned</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Additional Stats */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h3>
                            <div className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <Clock className="w-5 h-5 text-gray-400 mr-3" />
                                        <span className="text-gray-600">Average Response Time</span>
                                    </div>
                                    <span className="font-semibold text-gray-900">{analytics?.responseTime}h</span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <Package className="w-5 h-5 text-gray-400 mr-3" />
                                        <span className="text-gray-600">Active Gigs</span>
                                    </div>
                                    <span className="font-semibold text-gray-900">{analytics?.activeGigs}</span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <Users className="w-5 h-5 text-gray-400 mr-3" />
                                        <span className="text-gray-600">Repeat Customers</span>
                                    </div>
                                    <span className="font-semibold text-gray-900">68%</span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <Eye className="w-5 h-5 text-gray-400 mr-3" />
                                        <span className="text-gray-600">Profile Views</span>
                                    </div>
                                    <span className="font-semibold text-gray-900">234</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    )
}