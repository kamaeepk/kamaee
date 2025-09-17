-- Insert sample users (these will be created via auth, but this shows the expected data)
-- Note: In production, users are created through Supabase Auth

-- Sample gigs
INSERT INTO gigs (id, seller_id, title, description, price, delivery_days, category, images, status) VALUES
(
    uuid_generate_v4(),
    (SELECT id FROM users WHERE role = 'seller' LIMIT 1),
    'I will design a professional logo for your business',
    'Get a stunning, unique logo that perfectly represents your brand. I''ll provide multiple concepts, unlimited revisions, and deliver high-quality files in all formats you need.',
    25.00,
    3,
    'Design',
    ARRAY['https://via.placeholder.com/400x300/2563eb/ffffff?text=Logo+Design'],
    'active'
),
(
    uuid_generate_v4(),
    (SELECT id FROM users WHERE role = 'seller' LIMIT 1),
    'I will develop a responsive website using React',
    'Build a modern, fast, and mobile-friendly website using the latest React technologies. Includes responsive design, SEO optimization, and clean code.',
    150.00,
    7,
    'Programming',
    ARRAY['https://via.placeholder.com/400x300/059669/ffffff?text=React+Website'],
    'active'
),
(
    uuid_generate_v4(),
    (SELECT id FROM users WHERE role = 'seller' LIMIT 1),
    'I will write engaging content for your blog',
    'High-quality, SEO-optimized blog posts that engage your audience and drive traffic. Well-researched, original content tailored to your brand voice.',
    50.00,
    2,
    'Writing',
    ARRAY['https://via.placeholder.com/400x300/dc2626/ffffff?text=Blog+Writing'],
    'active'
),
(
    uuid_generate_v4(),
    (SELECT id FROM users WHERE role = 'seller' LIMIT 1),
    'I will create a social media marketing strategy',
    'Comprehensive social media strategy including content calendar, hashtag research, and growth tactics for Instagram, Facebook, and Twitter.',
    75.00,
    5,
    'Marketing',
    ARRAY['https://via.placeholder.com/400x300/7c3aed/ffffff?text=Social+Media'],
    'active'
),
(
    uuid_generate_v4(),
    (SELECT id FROM users WHERE role = 'seller' LIMIT 1),
    'I will create a professional business plan',
    'Detailed business plan including market analysis, financial projections, and executive summary. Perfect for startups and funding applications.',
    200.00,
    10,
    'Business',
    ARRAY['https://via.placeholder.com/400x300/ea580c/ffffff?text=Business+Plan'],
    'active'
);

-- Sample categories for reference
-- Common freelance categories that will be used in the application:
-- Design, Programming, Writing, Marketing, Business, Video & Animation,
-- Music & Audio, Data, Translation, Legal