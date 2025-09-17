export interface User {
    id: string
    name: string
    email: string
    role: 'buyer' | 'seller' | 'admin'
    suspended: boolean
    created_at: string
}

export interface Gig {
    id: string
    seller_id: string
    title: string
    description: string
    price: number
    delivery_days: number
    category: string
    images: string[]
    status: 'active' | 'paused' | 'draft'
    created_at: string
    seller?: {
        name: string
        avatar?: string
    }
}

export interface Order {
    id: string
    gig_id: string
    buyer_id: string
    seller_id: string
    price: number
    status: 'pending' | 'in_progress' | 'completed' | 'cancelled' | 'disputed'
    created_at: string
    gig?: Gig
    buyer?: User
    seller?: User
}

export interface Dispute {
    id: string
    order_id: string
    opener_id: string
    reason: string
    status: 'open' | 'resolved' | 'escalated'
    created_at: string
    order?: Order
    opener?: User
}

export interface AuthState {
    user: User | null
    loading: boolean
}