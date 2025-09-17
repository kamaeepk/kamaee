'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import AdminLayout from '@/components/admin/AdminLayout'
import { apiClient } from '@/lib/api-client'
import { Users, Package, ShoppingCart, DollarSign } from 'lucide-react'

interface AdminStats {
    total_users: number
    total_gigs: number
    active_gigs: number
    total_orders: number
    pending_orders: number
    total_disputes: number
    open_disputes: number
}

export default function AdminDashboard() {
    const [stats, setStats] = useState<AdminStats | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        fetchStats()
    }, [])

    const fetchStats = async () => {
        try {
            setLoading(true)
            setError('')

            // Check if the method exists
            if (typeof apiClient.getAdminStats !== 'function') {
                throw new Error('getAdminStats method not available. Please restart the development server.')
            }

            const data = await apiClient.getAdminStats() as AdminStats
            setStats(data)
        } catch (err: any) {
            console.error('Error fetching admin stats:', err)
            setError(err.message || 'Failed to load statistics')
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <AdminLayout title="Dashboard">
                <div className="animate-pulse">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="bg-white p-6 rounded-lg shadow">
                                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                            </div>
                        ))}
                    </div>
                </div>
            </AdminLayout>
        )
    }

    if (error) {
        return (
            <AdminLayout title="Dashboard">
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                    <div className="text-red-800">{error}</div>
                    <button
                        onClick={fetchStats}
                        className="mt-2 text-red-600 hover:text-red-500 font-medium"
                    >
                        Try again
                    </button>
                </div>
            </AdminLayout>
        )
    }

    const statCards = [
        {
            title: 'Total Users',
            value: stats?.total_users || 0,
            icon: Users,
            color: 'bg-blue-500'
        },
        {
            title: 'Total Gigs',
            value: stats?.total_gigs || 0,
            icon: Package,
            color: 'bg-green-500'
        },
        {
            title: 'Total Orders',
            value: stats?.total_orders || 0,
            icon: ShoppingCart,
            color: 'bg-yellow-500'
        },
        {
            title: 'Total Disputes',
            value: stats?.total_disputes || 0,
            icon: DollarSign,
            color: 'bg-purple-500'
        }
    ]

    return (
        <AdminLayout title="Dashboard">
            <div className="space-y-6">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {statCards.map((stat, index) => (
                        <div key={index} className="bg-white overflow-hidden shadow rounded-lg">
                            <div className="p-5">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                        <div className={`${stat.color} p-3 rounded-md`}>
                                            <stat.icon className="h-6 w-6 text-white" />
                                        </div>
                                    </div>
                                    <div className="ml-5 w-0 flex-1">
                                        <dl>
                                            <dt className="text-sm font-medium text-gray-500 truncate">
                                                {stat.title}
                                            </dt>
                                            <dd className="text-lg font-medium text-gray-900">
                                                {stat.value}
                                            </dd>
                                        </dl>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white shadow rounded-lg p-6">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Pending Actions</h3>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-600">Active Gigs</span>
                                <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                                    {stats?.active_gigs || 0}
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-600">Pending Orders</span>
                                <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                                    {stats?.pending_orders || 0}
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-600">Open Disputes</span>
                                <span className="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                                    {stats?.open_disputes || 0}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white shadow rounded-lg p-6">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
                        <div className="space-y-3">
                            <Link
                                href="/admin/users"
                                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md border border-gray-200"
                            >
                                Manage Users
                            </Link>
                            <Link
                                href="/admin/gigs"
                                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md border border-gray-200"
                            >
                                Review Gigs
                            </Link>
                            <Link
                                href="/admin/orders"
                                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md border border-gray-200"
                            >
                                Monitor Orders
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    )
}