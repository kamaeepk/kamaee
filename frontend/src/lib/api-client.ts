import { createClient } from '@/lib/supabase'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

// Get auth token from Supabase session
const getAuthToken = async (): Promise<string | null> => {
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    return session?.access_token || null
}

// API client with authentication
class ApiClient {
    private baseURL: string

    constructor() {
        this.baseURL = API_BASE_URL
    }

    private async request<T>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<T> {
        const token = await getAuthToken()

        const config: RequestInit = {
            headers: {
                'Content-Type': 'application/json',
                ...(token && { Authorization: `Bearer ${token}` }),
                ...options.headers,
            },
            ...options,
        }

        const response = await fetch(`${this.baseURL}${endpoint}`, config)

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }))
            throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`)
        }

        return response.json()
    }

    // Gig endpoints
    async createGig(gigData: {
        title: string
        description: string
        price: number
        delivery_days: number
        category: string
        images: string[]
    }) {
        return this.request('/gigs', {
            method: 'POST',
            body: JSON.stringify(gigData),
        })
    }

    async getMyGigs() {
        return this.request('/gigs/my-gigs')
    }

    async getGig(gigId: string) {
        return this.request(`/gigs/${gigId}`)
    }

    async updateGig(gigId: string, updates: {
        title?: string
        description?: string
        price?: number
        delivery_days?: number
        category?: string
        images?: string[]
        status?: 'active' | 'paused' | 'draft' | 'pending'
    }) {
        return this.request(`/gigs/${gigId}`, {
            method: 'PUT',
            body: JSON.stringify(updates),
        })
    }

    async deleteGig(gigId: string) {
        return this.request(`/gigs/${gigId}`, {
            method: 'DELETE',
        })
    }

    async getGigs(params?: {
        skip?: number
        limit?: number
        search?: string
        category?: string
        seller_id?: string
    }, signal?: AbortSignal) {
        const searchParams = new URLSearchParams()

        if (params) {
            Object.entries(params).forEach(([key, value]) => {
                if (value !== undefined) {
                    searchParams.append(key, value.toString())
                }
            })
        }

        const queryString = searchParams.toString()
        const endpoint = `/gigs${queryString ? `?${queryString}` : ''}`

        return this.request(endpoint, signal ? { signal } : {})
    }

    // Order endpoints
    async createOrder(orderData: {
        gig_id: string
    }) {
        return this.request('/orders', {
            method: 'POST',
            body: JSON.stringify(orderData),
        })
    }

    async getMyOrders() {
        return this.request('/orders')
    }

    async getOrder(orderId: string) {
        return this.request(`/orders/${orderId}`)
    }

    async updateOrderStatus(orderId: string, status: string) {
        return this.request(`/orders/${orderId}`, {
            method: 'PUT',
            body: JSON.stringify({ status }),
        })
    }

    // Admin endpoints
    // User management
    async getAllUsers(params?: {
        skip?: number
        limit?: number
        role?: 'buyer' | 'seller' | 'admin'
        suspended?: boolean
    }) {
        const searchParams = new URLSearchParams()

        if (params) {
            Object.entries(params).forEach(([key, value]) => {
                if (value !== undefined) {
                    searchParams.append(key, value.toString())
                }
            })
        }

        const queryString = searchParams.toString()
        const endpoint = `/admin/users${queryString ? `?${queryString}` : ''}`

        return this.request(endpoint)
    }

    async getUser(userId: string) {
        return this.request(`/admin/users/${userId}`)
    }

    async updateUser(userId: string, updates: {
        name?: string
        email?: string
        role?: 'buyer' | 'seller' | 'admin'
        suspended?: boolean
    }) {
        return this.request(`/admin/users/${userId}`, {
            method: 'PUT',
            body: JSON.stringify(updates),
        })
    }

    async suspendUser(userId: string) {
        return this.request(`/admin/users/${userId}/suspend`, {
            method: 'POST',
        })
    }

    async unsuspendUser(userId: string) {
        return this.request(`/admin/users/${userId}/unsuspend`, {
            method: 'POST',
        })
    }

    // Gig management
    async getAllGigs(params?: {
        skip?: number
        limit?: number
        status_filter?: 'active' | 'paused' | 'draft' | 'pending'
    }) {
        const searchParams = new URLSearchParams()

        if (params) {
            Object.entries(params).forEach(([key, value]) => {
                if (value !== undefined) {
                    searchParams.append(key, value.toString())
                }
            })
        }

        const queryString = searchParams.toString()
        const endpoint = `/admin/gigs${queryString ? `?${queryString}` : ''}`

        return this.request(endpoint)
    }

    async approveGig(gigId: string) {
        return this.request(`/admin/gigs/${gigId}/approve`, {
            method: 'POST',
        })
    }

    async rejectGig(gigId: string) {
        return this.request(`/admin/gigs/${gigId}/reject`, {
            method: 'POST',
        })
    }

    // Order management
    async getAllOrders(params?: {
        skip?: number
        limit?: number
        status_filter?: 'pending' | 'in_progress' | 'completed' | 'cancelled'
    }) {
        const searchParams = new URLSearchParams()

        if (params) {
            Object.entries(params).forEach(([key, value]) => {
                if (value !== undefined) {
                    searchParams.append(key, value.toString())
                }
            })
        }

        const queryString = searchParams.toString()
        const endpoint = `/admin/orders${queryString ? `?${queryString}` : ''}`

        return this.request(endpoint)
    }

    async resolveOrder(orderId: string) {
        return this.request(`/admin/orders/${orderId}/resolve`, {
            method: 'POST',
        })
    }

    // Admin stats
    async getAdminStats() {
        return this.request('/admin/stats')
    }
}

export const apiClient = new ApiClient()
export default apiClient