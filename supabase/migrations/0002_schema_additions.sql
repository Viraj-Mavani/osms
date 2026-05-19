-- ============================================================
-- OSMS Migration 0002
-- Adds BRD-required fields and storage bucket for tenant logos
-- ============================================================

-- -------------------------------------------------------
-- Tenants: add address (BRD 4.1 onboarding capture)
-- -------------------------------------------------------
ALTER TABLE tenants ADD COLUMN address TEXT;

-- -------------------------------------------------------
-- Eye records: add remaining BRD Rx fields
--   VA  = Visual Acuity (text, e.g. "6/6")
--   Spl = Spl / Single Vision
--   DV  = Distance Vision
--   NV  = Near Vision
-- -------------------------------------------------------
ALTER TABLE eye_records
  ADD COLUMN od_va   VARCHAR(20),
  ADD COLUMN od_spl  NUMERIC(4,2),
  ADD COLUMN od_dv   NUMERIC(4,2),
  ADD COLUMN od_nv   NUMERIC(4,2),
  ADD COLUMN os_va   VARCHAR(20),
  ADD COLUMN os_spl  NUMERIC(4,2),
  ADD COLUMN os_dv   NUMERIC(4,2),
  ADD COLUMN os_nv   NUMERIC(4,2);

-- -------------------------------------------------------
-- Storage bucket for tenant logos (public read)
-- -------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('logos', 'logos', true)
ON CONFLICT (id) DO NOTHING;

-- Authenticated users can upload to the logos bucket
CREATE POLICY "Authenticated users can upload logos"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'logos');

-- Public read of all logos (bucket is public)
CREATE POLICY "Public can view logos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'logos');

-- Authenticated users can update/delete logos they uploaded
CREATE POLICY "Authenticated users can update logos"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'logos' AND owner = auth.uid());

CREATE POLICY "Authenticated users can delete logos"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'logos' AND owner = auth.uid());
