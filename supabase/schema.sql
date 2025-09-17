-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
CREATE TYPE user_role AS ENUM ('buyer', 'seller', 'admin');

CREATE TYPE gig_status AS ENUM ('active', 'paused', 'draft');

CREATE TYPE order_status AS ENUM ('pending', 'in_progress', 'completed', 'cancelled', 'disputed');

CREATE TYPE dispute_status AS ENUM ('open', 'resolved', 'escalated');

-- Users table (extends Supabase auth.users)
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    role user_role NOT NULL DEFAULT 'buyer',
    suspended BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP
    WITH
        TIME ZONE DEFAULT NOW()
);

-- Gigs table
CREATE TABLE gigs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    price DECIMAL(10,2) NOT NULL CHECK (price > 0),
    delivery_days INTEGER NOT NULL CHECK (delivery_days > 0),
    category TEXT NOT NULL,
    images TEXT[] DEFAULT '{}',
    status gig_status NOT NULL DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders table
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    gig_id UUID NOT NULL REFERENCES gigs(id) ON DELETE CASCADE,
    buyer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    price DECIMAL(10,2) NOT NULL CHECK (price > 0),
    status order_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

-- Constraints
CONSTRAINT different_buyer_seller CHECK (buyer_id != seller_id) );

-- Disputes table
CREATE TABLE disputes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4 (),
    order_id UUID NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    opener_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    reason TEXT NOT NULL,
    status dispute_status NOT NULL DEFAULT 'open',
    created_at TIMESTAMP
    WITH
        TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users (email);

CREATE INDEX idx_users_role ON users (role);

CREATE INDEX idx_gigs_seller_id ON gigs (seller_id);

CREATE INDEX idx_gigs_category ON gigs (category);

CREATE INDEX idx_gigs_status ON gigs (status);

CREATE INDEX idx_gigs_created_at ON gigs (created_at);

CREATE INDEX idx_orders_buyer_id ON orders (buyer_id);

CREATE INDEX idx_orders_seller_id ON orders (seller_id);

CREATE INDEX idx_orders_gig_id ON orders (gig_id);

CREATE INDEX idx_orders_status ON orders (status);

CREATE INDEX idx_orders_created_at ON orders (created_at);

CREATE INDEX idx_disputes_order_id ON disputes (order_id);

CREATE INDEX idx_disputes_opener_id ON disputes (opener_id);

CREATE INDEX idx_disputes_status ON disputes (status);

-- Row Level Security (RLS) policies

-- Users table policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile" ON users FOR
SELECT USING (auth.uid () = id);

CREATE POLICY "Users can update their own profile" ON users FOR
UPDATE USING (auth.uid () = id);

CREATE POLICY "Public read access for basic user info" ON users FOR
SELECT USING (true);

-- Gigs table policies
ALTER TABLE gigs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Everyone can view active gigs" ON gigs FOR
SELECT USING (status = 'active');

CREATE POLICY "Sellers can manage their own gigs" ON gigs FOR ALL USING (auth.uid () = seller_id);

CREATE POLICY "Admins can manage all gigs" ON gigs FOR ALL USING (
    EXISTS (
        SELECT 1
        FROM users
        WHERE
            id = auth.uid ()
            AND role = 'admin'
    )
);

-- Orders table policies
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own orders" ON orders FOR
SELECT USING (
        auth.uid () = buyer_id
        OR auth.uid () = seller_id
        OR EXISTS (
            SELECT 1
            FROM users
            WHERE
                id = auth.uid ()
                AND role = 'admin'
        )
    );

CREATE POLICY "Buyers can create orders" ON orders FOR
INSERT
WITH
    CHECK (auth.uid () = buyer_id);

CREATE POLICY "Order participants can update orders" ON orders FOR
UPDATE USING (
    auth.uid () = buyer_id
    OR auth.uid () = seller_id
    OR EXISTS (
        SELECT 1
        FROM users
        WHERE
            id = auth.uid ()
            AND role = 'admin'
    )
);

-- Disputes table policies
ALTER TABLE disputes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Order participants can view disputes" ON disputes FOR
SELECT USING (
        auth.uid () = opener_id
        OR EXISTS (
            SELECT 1
            FROM orders o
            WHERE
                o.id = order_id
                AND (
                    o.buyer_id = auth.uid ()
                    OR o.seller_id = auth.uid ()
                )
        )
        OR EXISTS (
            SELECT 1
            FROM users
            WHERE
                id = auth.uid ()
                AND role = 'admin'
        )
    );

CREATE POLICY "Order participants can create disputes" ON disputes FOR
INSERT
WITH
    CHECK (
        auth.uid () = opener_id
        AND EXISTS (
            SELECT 1
            FROM orders o
            WHERE
                o.id = order_id
                AND (
                    o.buyer_id = auth.uid ()
                    OR o.seller_id = auth.uid ()
                )
        )
    );

CREATE POLICY "Admins can manage all disputes" ON disputes FOR ALL USING (
    EXISTS (
        SELECT 1
        FROM users
        WHERE
            id = auth.uid ()
            AND role = 'admin'
    )
);

-- Functions for automatic data handling

-- Function to create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, name, email, role)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'name', 'User'),
        NEW.email,
        COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'buyer')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to automatically create user profile
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update orders seller_id when gig seller changes
CREATE OR REPLACE FUNCTION public.sync_order_seller()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE orders 
    SET seller_id = NEW.seller_id 
    WHERE gig_id = NEW.id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to sync seller_id in orders when gig seller changes
CREATE TRIGGER on_gig_seller_update
    AFTER UPDATE OF seller_id ON gigs
    FOR EACH ROW EXECUTE FUNCTION public.sync_order_seller();