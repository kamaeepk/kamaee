/**
 * Simple client-side cache implementation with TTL (Time To Live)
 */

interface CacheItem<T> {
    data: T
    timestamp: number
    ttl: number
}

class ClientCache {
    private cache = new Map<string, CacheItem<any>>()
    private defaultTTL = 5 * 60 * 1000 // 5 minutes

    set<T>(key: string, data: T, ttl?: number): void {
        const item: CacheItem<T> = {
            data,
            timestamp: Date.now(),
            ttl: ttl || this.defaultTTL
        }
        this.cache.set(key, item)
    }

    get<T>(key: string): T | null {
        const item = this.cache.get(key)
        if (!item) return null

        const now = Date.now()
        if (now - item.timestamp > item.ttl) {
            this.cache.delete(key)
            return null
        }

        return item.data
    }

    has(key: string): boolean {
        const item = this.cache.get(key)
        if (!item) return false

        const now = Date.now()
        if (now - item.timestamp > item.ttl) {
            this.cache.delete(key)
            return false
        }

        return true
    }

    delete(key: string): void {
        this.cache.delete(key)
    }

    clear(): void {
        this.cache.clear()
    }

    // Clean expired items
    cleanup(): void {
        const now = Date.now()
        const keysToDelete: string[] = []

        this.cache.forEach((item, key) => {
            if (now - item.timestamp > item.ttl) {
                keysToDelete.push(key)
            }
        })

        keysToDelete.forEach(key => this.cache.delete(key))
    }

    // Get cache size
    size(): number {
        return this.cache.size
    }
}

// Export a singleton instance
export const clientCache = new ClientCache()

// Cleanup expired items every 5 minutes
if (typeof window !== 'undefined') {
    setInterval(() => {
        clientCache.cleanup()
    }, 5 * 60 * 1000)
}