#!/usr/bin/env python3

from dotenv import load_dotenv
import os
from supabase import create_client

load_dotenv()
url = os.getenv('SUPABASE_URL')
key = os.getenv('SUPABASE_SERVICE_ROLE_KEY')
supabase = create_client(url, key)

# Test the gigs query
try:
    response = supabase.table('gigs').select(
        '*, seller:users!gigs_seller_id_fkey(id, name, email, role, created_at)').eq('status', 'active').limit(1).execute()

    print('Query successful!')
    if response.data:
        print('Sample gig:')
        gig = response.data[0]
        print('Gig ID:', gig['id'])
        print('Seller data:', gig['seller'])
    else:
        print('No gigs found')
except Exception as e:
    print('Query failed:', str(e))
