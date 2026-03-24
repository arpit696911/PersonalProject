-- Profiles Table
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    full_name TEXT,
    selected_charity_id UUID, -- FK later
    charity_percentage INT NOT NULL DEFAULT 10 CHECK (charity_percentage >= 10 AND charity_percentage <= 100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Charities Table
CREATE TABLE charities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    logo_url TEXT,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE profiles ADD CONSTRAINT fk_profiles_charity FOREIGN KEY (selected_charity_id) REFERENCES charities(id) ON DELETE SET NULL;

-- Subscriptions Table
CREATE TABLE subscriptions (
    user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
    stripe_customer_id TEXT UNIQUE,
    stripe_subscription_id TEXT UNIQUE,
    plan_interval TEXT CHECK (plan_interval IN ('month', 'year')),
    status TEXT NOT NULL CHECK (status IN ('active', 'past_due', 'canceled', 'unpaid', 'incomplete', 'incomplete_expired', 'trialing')),
    current_period_end TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);

-- Scores Table
CREATE TABLE scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    score_value INT NOT NULL CHECK (score_value BETWEEN 1 AND 45),
    date_played DATE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_scores_user_id ON scores(user_id);
CREATE INDEX idx_scores_date_created ON scores(date_played DESC, created_at DESC);

-- Trigger to heavily enforce rolling 5-score limit entirely at the DB layer
CREATE OR REPLACE FUNCTION enforce_score_limit()
RETURNS TRIGGER AS $$
BEGIN
    IF (SELECT count(*) FROM scores WHERE user_id = NEW.user_id) >= 5 THEN
        DELETE FROM scores 
        WHERE id IN (
            SELECT id FROM scores 
            WHERE user_id = NEW.user_id 
            ORDER BY date_played ASC, created_at ASC 
            LIMIT ((SELECT count(*) FROM scores WHERE user_id = NEW.user_id) - 4)
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_enforce_score_limit
BEFORE INSERT ON scores
FOR EACH ROW
EXECUTE FUNCTION enforce_score_limit();

-- Draws Table
CREATE TABLE draws (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    draw_month DATE NOT NULL UNIQUE,
    status TEXT NOT NULL CHECK (status IN ('simulated', 'published')),
    winning_numbers INT[] NOT NULL CHECK (array_length(winning_numbers, 1) = 5),
    total_prize_pool NUMERIC(10, 2) NOT NULL DEFAULT 0,
    match_5_pool NUMERIC(10, 2) NOT NULL DEFAULT 0,
    match_4_pool NUMERIC(10, 2) NOT NULL DEFAULT 0,
    match_3_pool NUMERIC(10, 2) NOT NULL DEFAULT 0,
    is_jackpot_won BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_draws_month ON draws(draw_month);

-- Draw Winners Table
CREATE TABLE draw_winners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    draw_id UUID NOT NULL REFERENCES draws(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    match_tier INT NOT NULL CHECK (match_tier IN (3, 4, 5)),
    prize_amount NUMERIC(10, 2) NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('pending_proof', 'pending_review', 'approved', 'rejected', 'paid')),
    proof_image_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_draw_winners_draw_id ON draw_winners(draw_id);
CREATE INDEX idx_draw_winners_user_id ON draw_winners(user_id);
CREATE INDEX idx_draw_winners_status ON draw_winners(status);

-- Charity Ledger
CREATE TABLE charity_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    charity_id UUID NOT NULL REFERENCES charities(id) ON DELETE RESTRICT,
    user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    amount NUMERIC(10, 2) NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('subscription_split', 'independent_donation')),
    stripe_payment_intent_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_charity_ledger_charity_id ON charity_ledger(charity_id);

-- System Variables
CREATE TABLE system_variables (
    key TEXT PRIMARY KEY,
    value NUMERIC(15, 2) NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed Initial Rollover Ledger
INSERT INTO system_variables (key, value) VALUES ('current_jackpot_rollover', 0) ON CONFLICT DO NOTHING;

-- Trigger systematically structurally securely injecting identically naturally natively executing safely cleanly gracefully organically properly reliably 
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    'user'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
