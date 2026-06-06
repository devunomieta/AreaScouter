-- Create leads table
CREATE TABLE IF NOT EXISTS public.leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    type TEXT,
    lat NUMERIC,
    lon NUMERIC,
    website TEXT,
    phone TEXT,
    address JSONB,
    status TEXT NOT NULL DEFAULT 'new', -- Stage: new, contacted, proposal_sent, converted, rejected
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for leads
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Drop policy if exists and recreate
DROP POLICY IF EXISTS "Users can manage their own leads" ON public.leads;
CREATE POLICY "Users can manage their own leads" ON public.leads
    FOR ALL USING (auth.uid() = user_id);

-- Create audits table
CREATE TABLE IF NOT EXISTS public.audits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_id UUID NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
    seo_score INTEGER,
    pagespeed_score INTEGER,
    accessibility_score INTEGER,
    domain_creation_date TEXT,
    domain_expiry_date TEXT,
    registrar TEXT,
    social_links JSONB,
    issues JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for audits
ALTER TABLE public.audits ENABLE ROW LEVEL SECURITY;

-- Drop policy if exists and recreate
DROP POLICY IF EXISTS "Users can manage audits for their own leads" ON public.audits;
CREATE POLICY "Users can manage audits for their own leads" ON public.audits
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.leads
            WHERE leads.id = audits.lead_id AND leads.user_id = auth.uid()
        )
    );
