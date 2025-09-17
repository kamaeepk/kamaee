#!/usr/bin/env python3

from dotenv import load_dotenv
import os
from supabase import create_client
import uuid
from datetime import datetime

# Load environment variables
load_dotenv()

# Initialize Supabase client
url = os.getenv('SUPABASE_URL')
key = os.getenv('SUPABASE_SERVICE_ROLE_KEY')

if not url or not key:
    print('Missing environment variables')
    exit(1)

supabase = create_client(url, key)

# Use existing user IDs from the database
seller_1_id = 'b3d2dc8b-e5a9-41ad-899d-890410993717'  # Muhammed Waqar Ahmed
seller_2_id = '1d0db4ab-2d79-46aa-8230-dd07b8156658'  # mwa
# Reuse first seller for more variety
seller_3_id = 'b3d2dc8b-e5a9-41ad-899d-890410993717'

# Sample gigs data with reliable Unsplash images - using existing seller UUIDs
sample_gigs = [
    {
        'id': str(uuid.uuid4()),
        'seller_id': seller_1_id,
        'title': 'I will design a professional logo for your business',
        'description': 'Get a stunning, professional logo that represents your brand perfectly. I specialize in modern, minimalist designs that work across all platforms. Unlimited revisions included until you\'re 100% satisfied.',
        'price': 25,
        'delivery_days': 3,
        'category': 'Design',
        'images': ['https://images.unsplash.com/photo-1626785774573-4b799315345d?w=400&h=300&fit=crop'],
        'status': 'active',
        'created_at': datetime.utcnow().isoformat()
    },
    {
        'id': str(uuid.uuid4()),
        'seller_id': seller_1_id,
        'title': 'I will develop a responsive website using React',
        'description': 'Modern, fast, and mobile-friendly websites built with the latest React technologies. Full responsive design, SEO optimization, and clean code guaranteed.',
        'price': 150,
        'delivery_days': 7,
        'category': 'Programming',
        'images': ['https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400&h=300&fit=crop'],
        'status': 'active',
        'created_at': datetime.utcnow().isoformat()
    },
    {
        'id': str(uuid.uuid4()),
        'seller_id': seller_2_id,
        'title': 'I will write engaging content for your blog',
        'description': 'High-quality, SEO-optimized blog posts that engage your audience and drive traffic. Research-backed content with compelling headlines and calls-to-action.',
        'price': 50,
        'delivery_days': 2,
        'category': 'Writing',
        'images': ['https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400&h=300&fit=crop'],
        'status': 'active',
        'created_at': datetime.utcnow().isoformat()
    },
    {
        'id': str(uuid.uuid4()),
        'seller_id': seller_2_id,
        'title': 'I will create social media content strategy',
        'description': 'Complete social media strategy including content calendar, post templates, and engagement tactics. Boost your social presence and grow your following.',
        'price': 75,
        'delivery_days': 5,
        'category': 'Marketing',
        'images': ['https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=400&h=300&fit=crop'],
        'status': 'active',
        'created_at': datetime.utcnow().isoformat()
    },
    {
        'id': str(uuid.uuid4()),
        'seller_id': seller_1_id,
        'title': 'I will create a comprehensive business plan',
        'description': 'Professional business plan with market analysis, financial projections, and strategic planning. Perfect for startups and established businesses seeking funding.',
        'price': 200,
        'delivery_days': 10,
        'category': 'Business',
        'images': ['https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=400&h=300&fit=crop'],
        'status': 'active',
        'created_at': datetime.utcnow().isoformat()
    }
]


def seed_database():
    try:
        print("Seeding database with sample gigs...")

        # Insert sample gigs (skip users since we're using existing ones)
        print("Inserting sample gigs...")
        for gig in sample_gigs:
            try:
                result = supabase.table('gigs').insert(gig).execute()
                print(f"✓ Added gig: {gig['title']}")
            except Exception as e:
                if "duplicate key" in str(e) or "already exists" in str(e):
                    print(f"- Gig {gig['title']} already exists, skipping")
                else:
                    print(f"✗ Error adding gig {gig['title']}: {e}")

        print("\n✅ Database seeding completed!")

        # Verify data
        gigs_result = supabase.table('gigs').select('id, title').execute()
        users_result = supabase.table('users').select('id, name').execute()

        print(f"\n📊 Summary:")
        print(f"- Users: {len(users_result.data)}")
        print(f"- Gigs: {len(gigs_result.data)}")

    except Exception as e:
        print(f"❌ Error seeding database: {e}")


if __name__ == "__main__":
    seed_database()
