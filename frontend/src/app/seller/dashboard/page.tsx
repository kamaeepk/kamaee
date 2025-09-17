'use client'

import { useState } from 'react'
import { Header } from '@/components/header'
import { useAuth } from '@/lib/auth-provider'
import { Plus, Edit, Pause, Play, Trash2, Eye, DollarSign, Clock } from 'lucide-react'
import Link from 'next/link'

// Mock data
const mockGigs = [
    {
        id: '1',
        title: 'Professional Logo Design',
        price: 25,
        delivery_days: 3,
        status: 'active',
        orders: 5,
        revenue: 125,
        views: 234
    },
    {
        id: '2',
        title: 'React Website Development',
        price: 150,
        delivery_days: 7,
        status: 'paused',
        orders: 2,
        revenue: 300,
        views: 89
    }
]

const mockOrders = [
    {
        id: '1',
        gig_title: 'Professional Logo Design',
        buyer_name: 'John Smith',
        price: 25,
        status: 'in_progress',
        created_at: '2024-01-15'
    },
    {
        id: '2',
        gig_title: 'React Website Development',
        buyer_name: 'Sarah Johnson',
        price: 150,
        status: 'pending',
        created_at: '2024-01-14'
    }
]

export default function SellerDashboard() {
    const { user } = useAuth()
    const [activeTab, setActiveTab] = useState<'overview' | 'gigs' | 'orders'>('overview')

    if (!user || user.role !== 'seller') {
        return (
            <div className="min-h-screen bg-gray-50">
                <Header />
                <div className="max-w-4xl mx-auto px-4 py-12 text-center">
                    <h1 className="text-2xl font-bold text-secondary-900 mb-4">Access Denied</h1>
                    <p className="text-secondary-600">You need to be a seller to access this page.</p>
                </div>
            </div>
        )
    }

    const totalRevenue = mockGigs.reduce((sum, gig) => sum + gig.revenue, 0)
    const totalOrders = mockGigs.reduce((sum, gig) => sum + gig.orders, 0)
    const activeGigs = mockGigs.filter(gig => gig.status === 'active').length

    return (
        <div className="min-h-screen bg-gray-50">
            <Header />

            <div className="max-w-6xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-secondary-900">Seller Dashboard</h1>
                    <p className="text-secondary-600 mt-2">Manage your services and orders</p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div className="card">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-secondary-600">Total Revenue</p>
                                <p className="text-2xl font-bold text-secondary-900">${totalRevenue}</p>
                            </div>
                            <DollarSign className="text-green-500" size={24} />
                        </div>
                    </div>

                    <div className="card">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-secondary-600">Total Orders</p>
                                <p className="text-2xl font-bold text-secondary-900">{totalOrders}</p>
                            </div>
                            <Eye className="text-blue-500" size={24} />
                        </div>
                    </div>

                    <div className="card">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-secondary-600">Active Gigs</p>
                                <p className="text-2xl font-bold text-secondary-900">{activeGigs}</p>
                            </div>
                            <Play className="text-primary-500" size={24} />
                        </div>
                    </div>

                    <div className="card">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-secondary-600">Pending Orders</p>
                                <p className="text-2xl font-bold text-secondary-900">
                                    {mockOrders.filter(o => o.status === 'pending').length}
                                </p>
                            </div>
                            <Clock className="text-orange-500" size={24} />
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="mb-6">
                    <div className="border-b border-secondary-200">
                        <nav className="-mb-px flex space-x-8">
                            {[
                                { key: 'overview', label: 'Overview' },
                                { key: 'gigs', label: 'My Gigs' },
                                { key: 'orders', label: 'Orders' }
                            ].map((tab) => (
                                <button
                                    key={tab.key}
                                    onClick={() => setActiveTab(tab.key as any)}
                                    className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === tab.key
                                            ? 'border-primary-500 text-primary-600'
                                            : 'border-transparent text-secondary-500 hover:text-secondary-700 hover:border-secondary-300'
                                        }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </nav>
                    </div>
                </div>

                {/* Tab Content */}
                {activeTab === 'overview' && (
                    <div className="space-y-6">
                        <div className="card">
                            <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
                            <div className="space-y-3">
                                {mockOrders.slice(0, 3).map((order) => (
                                    <div key={order.id} className="flex items-center justify-between py-2 border-b border-secondary-100 last:border-0">
                                        <div>
                                            <p className="font-medium">{order.gig_title}</p>
                                            <p className="text-sm text-secondary-600">Order from {order.buyer_name}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-medium">${order.price}</p>
                                            <span className={`inline-block px-2 py-1 text-xs rounded-full ${order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                    order.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                                                        'bg-green-100 text-green-800'
                                                }`}>
                                                {order.status.replace('_', ' ')}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'gigs' && (
                    <div>
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-semibold">My Gigs</h2>
                            <Link href="/seller/gigs/new" className="btn-primary flex items-center gap-2">
                                <Plus size={16} />
                                Create New Gig
                            </Link>
                        </div>

                        <div className="space-y-4">
                            {mockGigs.map((gig) => (
                                <div key={gig.id} className="card">
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1">
                                            <h3 className="font-semibold text-lg">{gig.title}</h3>
                                            <div className="flex items-center gap-4 mt-2 text-sm text-secondary-600">
                                                <span>${gig.price}</span>
                                                <span>{gig.delivery_days} days delivery</span>
                                                <span>{gig.orders} orders</span>
                                                <span>{gig.views} views</span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <span className={`px-3 py-1 rounded-full text-sm ${gig.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                {gig.status}
                                            </span>

                                            <div className="flex gap-1">
                                                <button className="p-2 text-secondary-600 hover:text-primary-600">
                                                    <Edit size={16} />
                                                </button>
                                                <button className="p-2 text-secondary-600 hover:text-orange-600">
                                                    {gig.status === 'active' ? <Pause size={16} /> : <Play size={16} />}
                                                </button>
                                                <button className="p-2 text-secondary-600 hover:text-red-600">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'orders' && (
                    <div>
                        <h2 className="text-xl font-semibold mb-6">Orders</h2>

                        <div className="card">
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-secondary-200">
                                            <th className="text-left py-3 px-4">Gig</th>
                                            <th className="text-left py-3 px-4">Buyer</th>
                                            <th className="text-left py-3 px-4">Price</th>
                                            <th className="text-left py-3 px-4">Status</th>
                                            <th className="text-left py-3 px-4">Date</th>
                                            <th className="text-left py-3 px-4">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {mockOrders.map((order) => (
                                            <tr key={order.id} className="border-b border-secondary-100 last:border-0">
                                                <td className="py-3 px-4 font-medium">{order.gig_title}</td>
                                                <td className="py-3 px-4">{order.buyer_name}</td>
                                                <td className="py-3 px-4">${order.price}</td>
                                                <td className="py-3 px-4">
                                                    <span className={`px-2 py-1 text-xs rounded-full ${order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                            order.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                                                                'bg-green-100 text-green-800'
                                                        }`}>
                                                        {order.status.replace('_', ' ')}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4">{order.created_at}</td>
                                                <td className="py-3 px-4">
                                                    <Link href={`/orders/${order.id}`} className="text-primary-600 hover:text-primary-700">
                                                        View
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}