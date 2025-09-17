'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-provider'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import DashboardLayout from '@/components/DashboardLayout'
import { apiClient } from '@/lib/api-client'
import {
    User,
    Mail,
    Phone,
    MapPin,
    Calendar,
    Edit,
    Save,
    X,
    Camera,
    Star,
    Award,
    DollarSign
} from 'lucide-react'

interface ProfileData {
    name: string
    email: string
    phone?: string
    location?: string
    bio?: string
    skills?: string[]
    languages?: string[]
    profile_picture?: string
}

export default function ProfilePage() {
    const { user } = useAuth()
    const [profileData, setProfileData] = useState<ProfileData>({
        name: user?.name || '',
        email: user?.email || '',
        phone: '',
        location: '',
        bio: '',
        skills: [],
        languages: []
    })
    const [isEditing, setIsEditing] = useState(false)
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

    // Mock stats for demo - replace with real API calls
    const [stats] = useState({
        totalOrders: user?.role === 'seller' ? 24 : 12,
        completedOrders: user?.role === 'seller' ? 22 : 10,
        rating: 4.8,
        totalEarnings: user?.role === 'seller' ? 2850 : 0,
        joinDate: user?.created_at || new Date().toISOString()
    })

    const handleSave = async () => {
        setLoading(true)
        try {
            // TODO: Implement API call to update profile
            // await apiClient.updateProfile(profileData)

            // Mock success for now
            setTimeout(() => {
                setMessage({ type: 'success', text: 'Profile updated successfully!' })
                setIsEditing(false)
                setLoading(false)

                // Clear message after 3 seconds
                setTimeout(() => setMessage(null), 3000)
            }, 1000)
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to update profile. Please try again.' })
            setLoading(false)
            setTimeout(() => setMessage(null), 3000)
        }
    }

    const handleCancel = () => {
        setProfileData({
            name: user?.name || '',
            email: user?.email || '',
            phone: '',
            location: '',
            bio: '',
            skills: [],
            languages: []
        })
        setIsEditing(false)
    }

    const addSkill = (skill: string) => {
        if (skill.trim() && !profileData.skills?.includes(skill.trim())) {
            setProfileData(prev => ({
                ...prev,
                skills: [...(prev.skills || []), skill.trim()]
            }))
        }
    }

    const removeSkill = (skillToRemove: string) => {
        setProfileData(prev => ({
            ...prev,
            skills: prev.skills?.filter(skill => skill !== skillToRemove) || []
        }))
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long'
        })
    }

    return (
        <ProtectedRoute allowedRoles={['buyer', 'seller']}>
            <DashboardLayout title="Profile">
                <div className="max-w-4xl mx-auto px-4 py-8">
                    {/* Success/Error Message */}
                    {message && (
                        <div className={`mb-6 p-4 rounded-lg ${message.type === 'success'
                            ? 'bg-green-50 border border-green-200 text-green-700'
                            : 'bg-red-50 border border-red-200 text-red-700'
                            }`}>
                            {message.text}
                        </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Profile Card */}
                        <div className="lg:col-span-1">
                            <div className="bg-white rounded-lg shadow p-6">
                                {/* Profile Picture */}
                                <div className="text-center mb-6">
                                    <div className="relative inline-block">
                                        <div className="h-24 w-24 rounded-full bg-gray-300 flex items-center justify-center mx-auto mb-4">
                                            {profileData.profile_picture ? (
                                                <img
                                                    src={profileData.profile_picture}
                                                    alt="Profile"
                                                    className="h-24 w-24 rounded-full object-cover"
                                                />
                                            ) : (
                                                <User className="h-12 w-12 text-gray-600" />
                                            )}
                                        </div>
                                        {isEditing && (
                                            <button className="absolute bottom-0 right-0 bg-primary-600 text-white rounded-full p-2 hover:bg-primary-700">
                                                <Camera className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                    <h2 className="text-xl font-semibold text-gray-900">{profileData.name}</h2>
                                    <p className="text-sm text-gray-500 capitalize">{user?.role}</p>
                                </div>

                                {/* Quick Stats */}
                                <div className="space-y-4">
                                    <div className="flex items-center text-sm text-gray-600">
                                        <Calendar className="h-4 w-4 mr-2" />
                                        Member since {formatDate(stats.joinDate)}
                                    </div>

                                    <div className="flex items-center text-sm text-gray-600">
                                        <Star className="h-4 w-4 mr-2 text-yellow-400" />
                                        {stats.rating} rating ({stats.completedOrders} reviews)
                                    </div>

                                    {user?.role === 'seller' && (
                                        <div className="flex items-center text-sm text-gray-600">
                                            <DollarSign className="h-4 w-4 mr-2 text-green-500" />
                                            ${stats.totalEarnings} earned
                                        </div>
                                    )}

                                    <div className="flex items-center text-sm text-gray-600">
                                        <Award className="h-4 w-4 mr-2 text-blue-500" />
                                        {stats.completedOrders} orders completed
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Profile Details */}
                        <div className="lg:col-span-2">
                            <div className="bg-white rounded-lg shadow">
                                {/* Header */}
                                <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                                    <h3 className="text-lg font-medium text-gray-900">Profile Information</h3>
                                    {!isEditing ? (
                                        <button
                                            onClick={() => setIsEditing(true)}
                                            className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                                        >
                                            <Edit className="h-4 w-4 mr-2" />
                                            Edit
                                        </button>
                                    ) : (
                                        <div className="flex space-x-2">
                                            <button
                                                onClick={handleCancel}
                                                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                                            >
                                                <X className="h-4 w-4 mr-2" />
                                                Cancel
                                            </button>
                                            <button
                                                onClick={handleSave}
                                                disabled={loading}
                                                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50"
                                            >
                                                <Save className="h-4 w-4 mr-2" />
                                                {loading ? 'Saving...' : 'Save'}
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {/* Form */}
                                <div className="px-6 py-4 space-y-6">
                                    {/* Basic Information */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Full Name
                                            </label>
                                            {isEditing ? (
                                                <input
                                                    type="text"
                                                    value={profileData.name}
                                                    onChange={(e) => setProfileData(prev => ({ ...prev, name: e.target.value }))}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 text-gray-900 placeholder-gray-500"
                                                />
                                            ) : (
                                                <p className="text-gray-900">{profileData.name}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Email
                                            </label>
                                            <p className="text-gray-900">{profileData.email}</p>
                                            <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Phone
                                            </label>
                                            {isEditing ? (
                                                <input
                                                    type="tel"
                                                    value={profileData.phone || ''}
                                                    onChange={(e) => setProfileData(prev => ({ ...prev, phone: e.target.value }))}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 text-gray-900 placeholder-gray-500"
                                                    placeholder="Your phone number"
                                                />
                                            ) : (
                                                <p className="text-gray-900">{profileData.phone || 'Not provided'}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Location
                                            </label>
                                            {isEditing ? (
                                                <input
                                                    type="text"
                                                    value={profileData.location || ''}
                                                    onChange={(e) => setProfileData(prev => ({ ...prev, location: e.target.value }))}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 text-gray-900 placeholder-gray-500"
                                                    placeholder="City, Country"
                                                />
                                            ) : (
                                                <p className="text-gray-900">{profileData.location || 'Not provided'}</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Bio */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Bio
                                        </label>
                                        {isEditing ? (
                                            <textarea
                                                value={profileData.bio || ''}
                                                onChange={(e) => setProfileData(prev => ({ ...prev, bio: e.target.value }))}
                                                rows={4}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 text-gray-900 placeholder-gray-500"
                                                placeholder="Tell us about yourself..."
                                            />
                                        ) : (
                                            <p className="text-gray-900">{profileData.bio || 'No bio provided'}</p>
                                        )}
                                    </div>

                                    {/* Skills (for sellers) */}
                                    {user?.role === 'seller' && (
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Skills
                                            </label>
                                            <div className="flex flex-wrap gap-2 mb-2">
                                                {profileData.skills?.map((skill, index) => (
                                                    <span
                                                        key={index}
                                                        className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary-100 text-primary-800"
                                                    >
                                                        {skill}
                                                        {isEditing && (
                                                            <button
                                                                onClick={() => removeSkill(skill)}
                                                                className="ml-2 text-primary-600 hover:text-primary-800"
                                                            >
                                                                <X className="h-3 w-3" />
                                                            </button>
                                                        )}
                                                    </span>
                                                ))}
                                            </div>
                                            {isEditing && (
                                                <input
                                                    type="text"
                                                    placeholder="Add a skill and press Enter"
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 text-gray-900 placeholder-gray-500"
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            e.preventDefault()
                                                            addSkill(e.currentTarget.value)
                                                            e.currentTarget.value = ''
                                                        }
                                                    }}
                                                />
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    )
}