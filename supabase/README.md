# Supabase Database Schema

This directory contains the database schema and seed data for the Kamaee freelance marketplace.

## Files

- `schema.sql` - Complete database schema with tables, indexes, RLS policies, and triggers
- `seed.sql` - Sample data for development and testing

## Database Structure

### Tables

1. **users** - User profiles (extends Supabase auth.users)
   - Links to Supabase authentication
   - Stores additional profile info (name, role, suspension status)
   - Roles: buyer, seller, admin

2. **gigs** - Service offerings by sellers
   - Title, description, pricing, delivery time
   - Category organization
   - Image gallery support
   - Status management (active, paused, draft)

3. **orders** - Purchase transactions
   - Links buyers to gigs/sellers
   - Price tracking and status management
   - Workflow: pending → in_progress → completed

4. **disputes** - Order dispute resolution
   - Tracks issues with orders
   - Admin escalation system
   - Resolution tracking

### Key Features

- **Row Level Security (RLS)** - Ensures users can only access their own data
- **Automatic triggers** - Handle user profile creation and data consistency
- **Proper indexing** - Optimized for common query patterns
- **Data validation** - Check constraints for data integrity

## Setup Instructions

1. Create a new Supabase project at https://supabase.com
2. Go to the SQL Editor in your Supabase dashboard
3. Run `schema.sql` to create the database structure
4. Optionally run `seed.sql` to add sample data

## Environment Variables

Add these to your `.env` file:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

## Notes

- Users are created through Supabase Auth, which automatically triggers profile creation
- The schema includes proper foreign key relationships and cascading deletes
- RLS policies ensure data security while allowing necessary access patterns
- All monetary values use DECIMAL for precision