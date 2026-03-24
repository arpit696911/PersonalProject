-- SECURITY LAYER: Row Level Security (RLS) Policies
-- This forcefully secures the database from the client side, ensuring that even if 
-- a malicious user intercepts their JWT and queries Supabase directly, they are bounded.

-- Enable RLS across the board
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE charities ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE draws ENABLE ROW LEVEL SECURITY;
ALTER TABLE draw_winners ENABLE ROW LEVEL SECURITY;
ALTER TABLE charity_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_variables ENABLE ROW LEVEL SECURITY;

-- 1. Profiles (Prevent Role Elevation)
CREATE POLICY "Profiles are viewable by owner" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile safely" ON profiles FOR UPDATE USING (auth.uid() = id) 
WITH CHECK (
  auth.uid() = id AND 
  -- Users CANNOT mutate their role to 'admin'
  role = (SELECT role FROM profiles WHERE id = auth.uid()) 
);

-- 2. Charities (Publicly readable, mutated only by backend)
CREATE POLICY "Charities are publicly readable" ON charities FOR SELECT USING (true);

-- 3. Subscriptions (Strictly owner bounded)
CREATE POLICY "Users see own subs" ON subscriptions FOR SELECT USING (auth.uid() = user_id);

-- 4. Scores (Owner bounded insertion and selection)
CREATE POLICY "View own scores" ON scores FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Insert own scores securely" ON scores FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 5. Draws (Drafts hidden)
CREATE POLICY "Published draws are public" ON draws FOR SELECT USING (status = 'published');

-- 6. Winners
CREATE POLICY "View own winnings" ON draw_winners FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Upload proof for own winnings" ON draw_winners FOR UPDATE 
USING (auth.uid() = user_id AND status = 'pending_proof');

-- 7. System Variables
-- Intentionally zero policies attached. Absolute DENY for all clients. 
-- Only the Node.js backend using the Service Role can manipulate rollover ledgers.
