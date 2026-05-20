-- SECURITY DEFINER runs as the function owner (postgres superuser), bypassing
-- all RLS. This is the correct pattern for "bootstrap" operations where the
-- user needs to create their first row in a table they don't yet belong to.
CREATE OR REPLACE FUNCTION create_tenant_and_link_profile(
  p_store_name TEXT,
  p_tax_id     TEXT    DEFAULT NULL,
  p_address    TEXT    DEFAULT NULL,
  p_logo_url   TEXT    DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tenant_id UUID;
  v_user_id   UUID := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  -- Idempotency: if the profile already has a tenant, return it.
  SELECT tenant_id INTO v_tenant_id
  FROM profiles
  WHERE id = v_user_id AND tenant_id IS NOT NULL;

  IF v_tenant_id IS NOT NULL THEN
    RETURN v_tenant_id;
  END IF;

  INSERT INTO tenants (store_name, tax_id, address, logo_url)
  VALUES (
    p_store_name,
    NULLIF(TRIM(COALESCE(p_tax_id, '')),   ''),
    NULLIF(TRIM(COALESCE(p_address, '')),  ''),
    p_logo_url
  )
  RETURNING id INTO v_tenant_id;

  UPDATE profiles
  SET tenant_id = v_tenant_id,
      role      = 'store_admin'
  WHERE id = v_user_id;

  RETURN v_tenant_id;
END;
$$;

-- Storage: allow authenticated users to upload to the logos bucket
-- (bucket is already public=true for reads; INSERT needs an explicit policy)
CREATE POLICY logos_upload_policy ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'logos');

CREATE POLICY logos_read_policy ON storage.objects
  FOR SELECT
  USING (bucket_id = 'logos');
