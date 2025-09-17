import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

export const createClient = () => {
    // Provide default values for build time
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key'

    return createClientComponentClient({
        supabaseUrl,
        supabaseKey,
    })
}