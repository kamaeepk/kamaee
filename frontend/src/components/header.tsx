'use client'

import Link from 'next/link'
import { useAuth } from '@/lib/auth-provider'
import { useState } from 'react'
import { Menu, X, User, LogOut } from 'lucide-react'

export function Header() {
    const { user, signOut } = useAuth()
    const [isMenuOpen, setIsMenuOpen] = useState(false)

    return (
        <header className="bg-white shadow-sm border-b">
            <div className="max-w-6xl mx-auto px-4">
                <div className="flex justify-between items-center py-4">
                    {/* Logo */}
                    <Link href="/" className="text-2xl font-bold text-primary-600">
                        Kamaee
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden md:flex items-center space-x-6">
                        <Link href="/gigs" className="text-secondary-700 hover:text-primary-600">
                            Browse Gigs
                        </Link>
                        {user?.role === 'seller' && (
                            <Link href="/dashboard/seller" className="text-secondary-700 hover:text-primary-600">
                                Sell Services
                            </Link>
                        )}
                        {user?.role === 'admin' && (
                            <Link href="/admin" className="text-secondary-700 hover:text-primary-600">
                                Admin
                            </Link>
                        )}
                    </nav>

                    {/* Auth Buttons */}
                    <div className="hidden md:flex items-center space-x-4">
                        {user ? (
                            <div className="flex items-center space-x-4">
                                <Link
                                    href={
                                        user.role === 'admin' ? '/admin' :
                                            user.role === 'seller' ? '/dashboard/seller' :
                                                '/dashboard/buyer'
                                    }
                                    className="flex items-center space-x-2 text-secondary-700 hover:text-primary-600"
                                >
                                    <User size={20} />
                                    <span>{user.name}</span>
                                </Link>
                                <Link
                                    href="/auth/logout"
                                    className="flex items-center space-x-2 text-secondary-700 hover:text-primary-600"
                                >
                                    <LogOut size={20} />
                                    <span>Sign Out</span>
                                </Link>
                            </div>
                        ) : (
                            <>
                                <Link href="/auth/signin" className="text-secondary-700 hover:text-primary-600">
                                    Sign In
                                </Link>
                                <Link href="/auth/signup" className="btn-primary">
                                    Get Started
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        className="md:hidden"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                    >
                        {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>

                {/* Mobile Menu */}
                {isMenuOpen && (
                    <div className="md:hidden border-t py-4">
                        <nav className="flex flex-col space-y-4">
                            <Link href="/gigs" className="text-secondary-700 hover:text-primary-600">
                                Browse Gigs
                            </Link>
                            {user?.role === 'seller' && (
                                <Link href="/seller/dashboard" className="text-secondary-700 hover:text-primary-600">
                                    Sell Services
                                </Link>
                            )}
                            {user?.role === 'admin' && (
                                <Link href="/admin" className="text-secondary-700 hover:text-primary-600">
                                    Admin
                                </Link>
                            )}
                            {user ? (
                                <>
                                    <Link
                                        href={
                                            user.role === 'admin' ? '/admin' :
                                                user.role === 'seller' ? '/dashboard/seller' :
                                                    '/dashboard/buyer'
                                        }
                                        className="text-secondary-700 hover:text-primary-600"
                                    >
                                        Dashboard
                                    </Link>
                                    <button
                                        onClick={() => signOut()}
                                        className="text-left text-secondary-700 hover:text-primary-600"
                                    >
                                        Sign Out
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link href="/auth/signin" className="text-secondary-700 hover:text-primary-600">
                                        Sign In
                                    </Link>
                                    <Link href="/auth/signup" className="text-secondary-700 hover:text-primary-600">
                                        Get Started
                                    </Link>
                                </>
                            )}
                        </nav>
                    </div>
                )}
            </div>
        </header>
    )
}