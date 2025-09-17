-- Check current enum values and update default status
-- The 'pending' value already exists in gig_status enum

-- Step 1: Check what enum values exist (informational)
-- SELECT unnest(enum_range(NULL::gig_status)) AS enum_values;

-- Step 2: Update the default status for new gigs to 'pending'
ALTER TABLE gigs ALTER COLUMN status SET DEFAULT 'pending';

-- Step 3: Verify the change
-- SELECT column_default FROM information_schema.columns
-- WHERE table_name = 'gigs' AND column_name = 'status';

-- Step 4: Optional - Update existing 'draft' gigs to 'pending' if desired
-- UPDATE gigs SET status = 'pending' WHERE status = 'draft';