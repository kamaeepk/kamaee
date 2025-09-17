-- Create storage bucket for gig images
-- Run this in Supabase SQL Editor

-- Create the bucket
INSERT INTO
    storage.buckets (id, name, public)
VALUES (
        'gig-images',
        'gig-images',
        true
    );

-- Create policy to allow authenticated users to upload to their own folder
CREATE POLICY "Users can upload gig images to their own folder" ON storage.objects
FOR INSERT WITH CHECK (
    bucket_id = 'gig-images' AND
    auth.uid()::text = (storage.foldername(name))[1] AND
    auth.role() = 'authenticated'
);

-- Create policy to allow public read access to all gig images
CREATE POLICY "Public read access to gig images" ON storage.objects FOR
SELECT USING (bucket_id = 'gig-images');

-- Create policy to allow users to update their own gig images
CREATE POLICY "Users can update their own gig images" ON storage.objects
FOR UPDATE USING (
    bucket_id = 'gig-images' AND
    auth.uid()::text = (storage.foldername(name))[1] AND
    auth.role() = 'authenticated'
);

-- Create policy to allow users to delete their own gig images
CREATE POLICY "Users can delete their own gig images" ON storage.objects
FOR DELETE USING (
    bucket_id = 'gig-images' AND
    auth.uid()::text = (storage.foldername(name))[1] AND
    auth.role() = 'authenticated'
);