'use client'

import { useState, useEffect } from 'react'
import AdminLayout from '@/components/admin/AdminLayout'
import { apiClient } from '@/lib/api-client'
import {
    Search,
    Filter,
    MoreHorizontal,
    UserX,
    UserCheck,
    Eye,
    ChevronLeft,
    ChevronRight
} from 'lucide-react'

interface User {
    id: string
    name: string
    email: string
    role: 'buyer' | 'seller' | 'admin'
    suspended: boolean
    created_at: string
}

export default function AdminUsers() {
    const [users, setUsers] = useState<User[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [searchTerm, setSearchTerm] = useState('')
    const [roleFilter, setRoleFilter] = useState<'all' | 'buyer' | 'seller' | 'admin'>('all')
    const [suspendedFilter, setSuspendedFilter] = useState<'all' | 'active' | 'suspended'>('all')
    const [currentPage, setCurrentPage] = useState(1)
    const [totalUsers, setTotalUsers] = useState(0)
    const [actionLoading, setActionLoading] = useState<string | null>(null)

    const usersPerPage = 10

    useEffect(() => {
        fetchUsers()
    }, [currentPage, roleFilter, suspendedFilter])

    const fetchUsers = async () => {
        try {
            setLoading(true)
            setError('')

            const params: any = {
                skip: (currentPage - 1) * usersPerPage,
                limit: usersPerPage
            }

            if (roleFilter !== 'all') {
                params.role = roleFilter
            }

            if (suspendedFilter !== 'all') {
                params.suspended = suspendedFilter === 'suspended'
            }

            const data = await apiClient.getAllUsers(params) as User[]
            setUsers(data)
            setTotalUsers(data.length) // This would be better with a total count from API
        } catch (err: any) {
            console.error('Error fetching users:', err)
            setError(err.message || 'Failed to load users')
        } finally {
            setLoading(false)
        }
    }

    const handleSuspendUser = async (userId: string) => {
        try {
            setActionLoading(userId)
            await apiClient.suspendUser(userId)
            await fetchUsers() // Refresh the list
        } catch (err: any) {
            console.error('Error suspending user:', err)
            alert(err.message || 'Failed to suspend user')
        } finally {
            setActionLoading(null)
        }
    }

    const handleUnsuspendUser = async (userId: string) => {
        try {
            setActionLoading(userId)
            await apiClient.unsuspendUser(userId)
            await fetchUsers() // Refresh the list
        } catch (err: any) {
            console.error('Error unsuspending user:', err)
            alert(err.message || 'Failed to unsuspend user')
        } finally {
            setActionLoading(null)
        }
    }

    const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const getRoleBadgeColor = (role: string) => {
        switch (role) {
            case 'admin': return 'bg-purple-100 text-purple-800'
            case 'seller': return 'bg-green-100 text-green-800'
            case 'buyer': return 'bg-blue-100 text-blue-800'
            default: return 'bg-gray-100 text-gray-800'
        }
    }

    const getStatusBadgeColor = (suspended: boolean) => {
        return suspended
            ? 'bg-red-100 text-red-800'
            : 'bg-green-100 text-green-800'
    }

    const totalPages = Math.ceil(totalUsers / usersPerPage)

    if (loading) {
        return (
            <AdminLayout title="User Management">
                <div className="animate-pulse space-y-4">
                    <div className="h-10 bg-gray-200 rounded w-1/3"></div>
                    <div className="space-y-3">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="h-16 bg-gray-200 rounded"></div>
                        ))}
                    </div>
                </div>
            </AdminLayout>
        )
    }

    return (
        <AdminLayout title="User Management">
            <div className="space-y-6">
                {/* Filters and Search */}
                <div className="bg-white shadow rounded-lg p-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Search Users
                            </label>
                            <div className="relative">
                                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Search by name or email..."
                                    className="pl-10 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Role
                            </label>
                            <select
                                value={roleFilter}
                                onChange={(e) => setRoleFilter(e.target.value as any)}
                                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            >
                                <option value="all">All Roles</option>
                                <option value="buyer">Buyers</option>
                                <option value="seller">Sellers</option>
                                <option value="admin">Admins</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Status
                            </label>
                            <select
                                value={suspendedFilter}
                                onChange={(e) => setSuspendedFilter(e.target.value as any)}
                                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            >
                                <option value="all">All Status</option>
                                <option value="active">Active</option>
                                <option value="suspended">Suspended</option>
                            </select>
                        </div>

                        <div className="flex items-end">
                            <button
                                onClick={fetchUsers}
                                className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                            >
                                Apply Filters
                            </button>
                        </div>
                    </div>
                </div>

                {/* Error State */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-md p-4">
                        <div className="text-red-800">{error}</div>
                        <button
                            onClick={fetchUsers}
                            className="mt-2 text-red-600 hover:text-red-500 font-medium"
                        >
                            Try again
                        </button>
                    </div>
                )}

                {/* Users Table */}
                <div className="bg-white shadow rounded-lg overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h3 className="text-lg font-medium text-gray-900">
                            Users ({filteredUsers.length})
                        </h3>
                    </div>

                    {/* Mobile Cards */}
                    <div className="md:hidden">
                        {filteredUsers.map((user) => (
                            <div key={user.id} className="border-b border-gray-200 p-4">
                                <div className="flex items-center justify-between mb-2">
                                    <div>
                                        <h4 className="font-medium text-gray-900">{user.name}</h4>
                                        <p className="text-sm text-gray-500">{user.email}</p>
                                    </div>
                                    <div className="flex space-x-2">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleBadgeColor(user.role)}`}>
                                            {user.role}
                                        </span>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeColor(user.suspended)}`}>
                                            {user.suspended ? 'Suspended' : 'Active'}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-gray-500">
                                        Joined {new Date(user.created_at).toLocaleDateString()}
                                    </span>
                                    <div className="flex space-x-2">
                                        {user.suspended ? (
                                            <button
                                                onClick={() => handleUnsuspendUser(user.id)}
                                                disabled={actionLoading === user.id}
                                                className="text-green-600 hover:text-green-900 text-sm font-medium disabled:opacity-50"
                                            >
                                                {actionLoading === user.id ? 'Loading...' : 'Unsuspend'}
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => handleSuspendUser(user.id)}
                                                disabled={actionLoading === user.id}
                                                className="text-red-600 hover:text-red-900 text-sm font-medium disabled:opacity-50"
                                            >
                                                {actionLoading === user.id ? 'Loading...' : 'Suspend'}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Desktop Table */}
                    <div className="hidden md:block overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        User
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Role
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Joined
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredUsers.map((user) => (
                                    <tr key={user.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div>
                                                <div className="text-sm font-medium text-gray-900">
                                                    {user.name}
                                                </div>
                                                <div className="text-sm text-gray-500">
                                                    {user.email}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleBadgeColor(user.role)}`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeColor(user.suspended)}`}>
                                                {user.suspended ? 'Suspended' : 'Active'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(user.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex justify-end space-x-2">
                                                {user.suspended ? (
                                                    <button
                                                        onClick={() => handleUnsuspendUser(user.id)}
                                                        disabled={actionLoading === user.id}
                                                        className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200 disabled:opacity-50"
                                                    >
                                                        <UserCheck className="h-4 w-4 mr-1" />
                                                        {actionLoading === user.id ? 'Loading...' : 'Unsuspend'}
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => handleSuspendUser(user.id)}
                                                        disabled={actionLoading === user.id}
                                                        className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 disabled:opacity-50"
                                                    >
                                                        <UserX className="h-4 w-4 mr-1" />
                                                        {actionLoading === user.id ? 'Loading...' : 'Suspend'}
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Empty State */}
                    {filteredUsers.length === 0 && !loading && (
                        <div className="text-center py-12">
                            <div className="text-gray-500">No users found</div>
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6 rounded-lg shadow">
                        <div className="flex-1 flex justify-between sm:hidden">
                            <button
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                            >
                                Previous
                            </button>
                            <button
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                            >
                                Next
                            </button>
                        </div>
                        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                            <div>
                                <p className="text-sm text-gray-700">
                                    Showing page <span className="font-medium">{currentPage}</span> of{' '}
                                    <span className="font-medium">{totalPages}</span>
                                </p>
                            </div>
                            <div>
                                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                                    <button
                                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                        disabled={currentPage === 1}
                                        className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                                    >
                                        <ChevronLeft className="h-5 w-5" />
                                    </button>
                                    <button
                                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                        disabled={currentPage === totalPages}
                                        className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                                    >
                                        <ChevronRight className="h-5 w-5" />
                                    </button>
                                </nav>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    )
}