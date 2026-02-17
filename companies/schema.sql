-- Companies table for CRM Wizard
-- Run this in Supabase SQL Editor

-- Create companies table
CREATE TABLE IF NOT EXISTS companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  website VARCHAR(500),
  phone VARCHAR(50),
  address TEXT,
  industry VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  org_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Enable RLS
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;

-- Create index for org_id for better performance
CREATE INDEX IF NOT EXISTS idx_companies_org_id ON companies(org_id);

-- Create index for name search
CREATE INDEX IF NOT EXISTS idx_companies_name ON companies(name);

-- RLS Policies for org-scoped access

-- Policy: Users can view companies in their own organization
CREATE POLICY "Users can view companies in their org"
ON companies FOR SELECT
TO authenticated
USING (
  org_id IN (
    SELECT org_id FROM auth.users WHERE id = auth.uid()
  )
);

-- Policy: Users can insert companies in their own organization
CREATE POLICY "Users can create companies in their org"
ON companies FOR INSERT
TO authenticated
WITH CHECK (
  org_id IN (
    SELECT org_id FROM auth.users WHERE id = auth.uid()
  )
);

-- Policy: Users can update companies in their own organization
CREATE POLICY "Users can update companies in their org"
ON companies FOR UPDATE
TO authenticated
USING (
  org_id IN (
    SELECT org_id FROM auth.users WHERE id = auth.uid()
  )
);

-- Policy: Users can delete companies in their own organization
CREATE POLICY "Users can delete companies in their org"
ON companies FOR DELETE
TO authenticated
USING (
  org_id IN (
    SELECT org_id FROM auth.users WHERE id = auth.uid()
  )
);

-- Note: For testing with mock data, you can insert records directly
-- In production, ensure org_id is set from the authenticated user's org
