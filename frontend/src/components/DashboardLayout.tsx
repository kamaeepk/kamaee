'use client'

import { useState, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/lib/auth-provider'
import {
    Menu,
    X,
    Home,
    Package,
    ShoppingBag,
    MessageCircle,
    User,
    Settings,
    LogOut,
    Bell,
    Search,
    ChevronDown,
    Plus,
    BarChart3,
    Star,
    DollarSign
} from 'lucide-react'

interface DashboardLayoutProps {
    children: React.ReactNode
    title?: string
}

export default function DashboardLayout({ children, title }: DashboardLayoutProps) {
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [userMenuOpen, setUserMenuOpen] = useState(false)
    const { user, signOut } = useAuth()
    const router = useRouter()
    const pathname = usePathname()

    // Navigation items based on user role
    const getNavigationItems = () => {
        if (user?.role === 'seller') {
            return [
                { name: 'Dashboard', href: '/dashboard/seller', icon: BarChart3 },
                { name: 'Orders', href: '/dashboard/seller/orders', icon: ShoppingBag },
                { name: 'Messages', href: '/dashboard/seller/messages', icon: MessageCircle },
                { name: 'Analytics', href: '/dashboard/seller/analytics', icon: BarChart3 },
                { name: 'Home', href: '/', icon: Home },
            ]
        } else if (user?.role === 'buyer') {
            return [
                { name: 'Dashboard', href: '/dashboard/buyer', icon: BarChart3 },
                { name: 'Messages', href: '/dashboard/buyer/messages', icon: MessageCircle },
                { name: 'Favorites', href: '/dashboard/buyer/favorites', icon: Star },
                { name: 'Home', href: '/', icon: Home },
                { name: 'Browse Services', href: '/gigs', icon: Search }, // Only buyers see this
            ]
        }

        // Default navigation for non-logged in users
        return [
            { name: 'Home', href: '/', icon: Home },
            { name: 'Browse Services', href: '/gigs', icon: Search },
        ]
    }

    const navigation = getNavigationItems()

    const handleLogout = async () => {
        try {
            await signOut()
        } catch (error) {
            console.error('Error logging out:', error)
        }
    }

    const isActive = (href: string) => {
        if (href === '/dashboard/seller' || href === '/dashboard/buyer') {
            return pathname === href
        }
        return pathname.startsWith(href)
    }

    useEffect(() => {
        // Close mobile menu when route changes
        setSidebarOpen(false)
        setUserMenuOpen(false)
    }, [pathname])

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Mobile sidebar backdrop */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Mobile sidebar */}
            <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform lg:hidden transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}>
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                    <Link href="/" className="text-xl font-bold text-primary-600">
                        Kamaee
                    </Link>
                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="p-2 rounded-md text-gray-400 hover:text-gray-500"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>
                <nav className="mt-4">
                    <div className="px-2 space-y-1">
                        {navigation.map((item) => {
                            const Icon = item.icon
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={`${isActive(item.href)
                                        ? 'bg-primary-50 text-primary-700 border-r-2 border-primary-500'
                                        : 'text-gray-700 hover:bg-gray-100'
                                        } group flex items-center px-3 py-2 text-sm font-medium rounded-l-md transition-colors`}
                                >
                                    <Icon className="h-5 w-5 mr-3" />
                                    {item.name}
                                </Link>
                            )
                        })}
                    </div>
                </nav>
            </div>

            {/* Desktop sidebar */}
            <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:bg-white lg:shadow-lg lg:flex lg:flex-col">
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                    <Link href="/" className="text-xl font-bold text-primary-600">
                        Kamaee
                    </Link>
                </div>
                <nav className="mt-4 flex-1">
                    <div className="px-2 space-y-1">
                        {navigation.map((item) => {
                            const Icon = item.icon
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={`${isActive(item.href)
                                        ? 'bg-primary-50 text-primary-700 border-r-2 border-primary-500'
                                        : 'text-gray-700 hover:bg-gray-100'
                                        } group flex items-center px-3 py-2 text-sm font-medium rounded-l-md transition-colors`}
                                >
                                    <Icon className="h-5 w-5 mr-3" />
                                    {item.name}
                                </Link>
                            )
                        })}
                    </div>
                </nav>

                {/* Quick Actions in Sidebar */}
                <div className="p-4 border-t border-gray-200">
                    {user?.role === 'seller' && (
                        <Link
                            href="/gigs/create"
                            className="w-full flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            Create Gig
                        </Link>
                    )}
                </div>
            </div>

            {/* Main content */}
            <div className="lg:pl-64">
                {/* Header */}
                <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-30">
                    <div className="px-4 sm:px-6 lg:px-8">
                        <div className="flex items-center justify-between h-16">
                            {/* Mobile menu button */}
                            <button
                                onClick={() => setSidebarOpen(true)}
                                className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-500"
                            >
                                <Menu className="h-5 w-5" />
                            </button>

                            {/* Page title */}
                            <div className="flex-1 lg:flex-none">
                                <h1 className="text-lg font-semibold text-gray-900">
                                    {title || 'Dashboard'}
                                </h1>
                            </div>

                            {/* Header actions */}
                            <div className="flex items-center space-x-4">
                                {/* Notifications */}
                                <button className="p-2 text-gray-400 hover:text-gray-500 relative">
                                    <Bell className="h-5 w-5" />
                                    {/* Notification badge */}
                                    <span className="absolute top-1 right-1 block h-2 w-2 bg-red-400 rounded-full"></span>
                                </button>

                                {/* User menu */}
                                <div className="relative">
                                    <button
                                        onClick={() => setUserMenuOpen(!userMenuOpen)}
                                        className="flex items-center text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                    >
                                        <div className="flex items-center space-x-2">
                                            <div className="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center">
                                                <User className="h-4 w-4 text-gray-600" />
                                            </div>
                                            <span className="hidden md:block text-gray-700 font-medium">
                                                {user?.name}
                                            </span>
                                            <ChevronDown className="hidden md:block h-4 w-4 text-gray-400" />
                                        </div>
                                    </button>

                                    {/* User dropdown menu */}
                                    {userMenuOpen && (
                                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-[9999] border border-gray-200">
                                            <div className="px-4 py-2 text-sm text-gray-500 border-b border-gray-100">
                                                <div className="font-medium text-gray-900">
                                                    {user?.name}
                                                </div>
                                                <div className="text-xs">{user?.email}</div>
                                                <div className="text-xs capitalize text-primary-600">
                                                    {user?.role}
                                                </div>
                                            </div>

                                            <Link
                                                href="/profile"
                                                className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                            >
                                                <User className="h-4 w-4 mr-3" />
                                                Profile
                                            </Link>

                                            <Link
                                                href="/settings"
                                                className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                            >
                                                <Settings className="h-4 w-4 mr-3" />
                                                Settings
                                            </Link>

                                            <div className="border-t border-gray-100">
                                                <button
                                                    onClick={handleLogout}
                                                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                                >
                                                    <LogOut className="h-4 w-4 mr-3" />
                                                    Sign out
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page content */}
                <main className="flex-1">
                    {children}
                </main>
            </div>
        </div>
    )
}